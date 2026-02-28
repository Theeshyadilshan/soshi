"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import cosineSimilarity from "compute-cosine-similarity";
import {
  getLatestUserEmbeddings,
  getPool,
  getRecommendationWeights,
} from "@/lib/ai";
import { QueryResult } from "pg";

export async function getRecommendationAnalytics() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required.");
  }

  try {
    const today = new Date();
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    // 1. Fetch Real Acceptance Rate & CTR from RecommendationLog
    const logs = await prisma.recommendationLog.findMany({
      where: {
        createdAt: { gte: sevenDaysAgo },
      },
    });

    const impressionsCount = logs.filter((l) => l.type === "IMPRESSION").length;
    const clicksCount = logs.filter((l) => l.type === "CLICK").length;

    const acceptanceRate =
      impressionsCount > 0 ? clicksCount / impressionsCount : 0;
    const ctr = impressionsCount > 0 ? clicksCount / impressionsCount : 0;

    // 2. Fetch Average Cosine Similarity Score (Global Logic)
    // Fetch latest 50 clicks and their corresponding user embeddings
    const recentClicks = await prisma.recommendationLog.findMany({
      where: {
        type: "CLICK",
        createdAt: { gte: sevenDaysAgo },
      },
      take: 50,
      orderBy: { createdAt: "desc" },
    });

    const clickUserIds = Array.from(new Set(recentClicks.map((c) => c.userId)));
    const clickVideoIds = Array.from(
      new Set(recentClicks.map((c) => c.videoId)),
    );

    const pool = await getPool();

    // Fetch video embeddings for those clicks
    const videoEmbeddingQuery = `
      SELECT videoid, embedding 
      FROM videoembeddings 
      WHERE videoid = ANY($1)
    `;
    const videoEmbeddingRes = await pool.query(videoEmbeddingQuery, [
      clickVideoIds,
    ]);
    const videoEmbeddingMap = new Map(
      videoEmbeddingRes.rows.map((r) => [r.videoid, r.embedding]),
    );

    // Create a map of userId -> latest embedding (for each specific click)
    // Actually, since each CLICK now has its own embedding, we can use it directly
    // but the loop below expects a map for user vectors if we were doing it the old way.
    // I'll simplify the loop to use the embedding from the log entry itself.

    let totalSimilarity = 0;
    let similarityCount = 0;
    const similarityTrendData: { time: string; score: number }[] = [];

    console.log(`[Analytics] Found ${recentClicks.length} recent clicks.`);
    console.log(
      `[Analytics] Video Embedding Map Size: ${videoEmbeddingMap.size}`,
    );
    if (videoEmbeddingMap.size > 0) {
      console.log(
        `[Analytics] Sample Map Key: ${Array.from(videoEmbeddingMap.keys())[0]}`,
      );
    }

    for (const click of recentClicks) {
      const userVec = click.combinedEmbedding;
      const videoVecRaw = videoEmbeddingMap.get(click.videoId);

      if (userVec && userVec.length > 0 && videoVecRaw) {
        let videoVec: number[] = [];
        try {
          if (Array.isArray(videoVecRaw)) {
            videoVec = videoVecRaw;
          } else if (typeof videoVecRaw === "string") {
            const normalized = videoVecRaw
              .replace(/^{/, "[")
              .replace(/}$/, "]");
            videoVec = JSON.parse(normalized);
          }
        } catch (e) {
          console.error(`[Analytics] Failed to parse video vector:`, e);
        }

        if (videoVec.length > 0) {
          // Check if vectors are zero-vectors (cosine similarity is undefined for them)
          const isUserZero = userVec.every((v) => v === 0);
          const isVideoZero = videoVec.every((v) => v === 0);

          if (!isUserZero && !isVideoZero) {
            const similarity = cosineSimilarity(userVec, videoVec);
            if (similarity !== null && !isNaN(similarity)) {
              totalSimilarity += similarity;
              similarityCount++;

              if (similarityTrendData.length < 15) {
                similarityTrendData.push({
                  time: click.createdAt.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  score: similarity,
                });
              }
            }
          }
        }
      }
    }

    const avgSimilarity =
      similarityCount > 0 ? totalSimilarity / similarityCount : 0;

    // 3. CTR Data for charts (Global trend)
    const ctrData = [];
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date(today);
      dayStart.setDate(today.getDate() - i);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const dayLogs = logs.filter(
        (l) => l.createdAt >= dayStart && l.createdAt <= dayEnd,
      );
      const dayImps = dayLogs.filter((l) => l.type === "IMPRESSION").length;
      const dayClicks = dayLogs.filter((l) => l.type === "CLICK").length;

      ctrData.push({
        time: dayStart.toLocaleDateString([], { weekday: "short" }),
        ctr: dayImps > 0 ? dayClicks / dayImps : 0,
      });
    }

    const weights = await getRecommendationWeights();

    return {
      success: true,
      metrics: {
        acceptanceRate,
        avgSimilarity,
        ctr,
        engagementBoost: acceptanceRate * 1.25,
        ctrData,
        similarityData: similarityTrendData.reverse(),
        weights,
      },
    };
  } catch (error) {
    console.error("Failed to fetch analytics:", error);
    return {
      success: false,
      error: "Failed to fetch recommendation analytics",
    };
  }
}

export async function updateRecommendationWeights(weights: {
  lastHour: number;
  weekly: number;
  query: number;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required.");
  }

  try {
    const updated = await prisma.recommendationWeights.upsert({
      where: { id: 1 },
      update: weights,
      create: { id: 1, ...weights },
    });

    return { success: true, weights: updated };
  } catch (error) {
    console.error("Failed to update weights:", error);
    return { success: false, error: "Failed to update recommendation weights" };
  }
}
