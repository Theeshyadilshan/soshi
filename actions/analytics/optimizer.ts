"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import cosineSimilarity from "compute-cosine-similarity";
import { getLatestUserEmbeddings, getPool } from "@/lib/ai";
import { add, multiply } from "mathjs";
import { revalidatePath } from "next/cache";

export async function optimizeRecommendationWeights() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.isAdmin) {
    throw new Error("Unauthorized: Admin access required.");
  }

  let bestWeights = { lastHour: 0.5, weekly: 0.3, query: 0.2 };

  try {
    // 1. Fetch recent successful interactions (CLICKS) from the last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const logs = await prisma.recommendationLog.findMany({
      where: {
        type: "CLICK",
        createdAt: { gte: sevenDaysAgo },
      },
      take: 200, // Limit sample size for performance
      orderBy: { createdAt: "desc" },
    });

    if (logs.length === 0) {
      return { success: false, error: "Not enough data to optimize." };
    }

    const clickVideoIds = Array.from(new Set(logs.map((l) => l.videoId)));

    // 2. Fetch video embeddings
    const pool = await getPool();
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

    // 3. Define weight candidates to test (Grid Search with Min 10% per component)
    const candidates: { lastHour: number; weekly: number; query: number }[] =
      [];
    for (let lh = 1; lh <= 8; lh++) {
      for (let w = 1; w <= 9 - lh; w++) {
        const q = 10 - lh - w;
        if (q < 1) continue;
        candidates.push({
          lastHour: lh / 10,
          weekly: w / 10,
          query: q / 10,
        });
      }
    }

    // 4. Evaluate candidates against each click
    const candidateScores = new Array(candidates.length).fill(0);
    let validLogsCount = 0;

    for (const log of logs) {
      const targetVec = videoEmbeddingMap.get(log.videoId);
      if (!targetVec) continue;

      // Check if wearable signals exist for this log
      const isLhZero =
        !log.lastHourEmbedding || log.lastHourEmbedding.every((v) => v === 0);
      const isWZero =
        !log.weeklyEmbedding || log.weeklyEmbedding.every((v) => v === 0);

      // If BOTH wearable signals are missing, this log provides NO signal for optimizing their weights
      if (isLhZero && isWZero) continue;

      validLogsCount++;

      // Use the exact components captured at the time of the click
      const lhVec = log.lastHourEmbedding;
      const wVec = log.weeklyEmbedding;
      const qVec = log.queryEmbedding;

      for (let i = 0; i < candidates.length; i++) {
        const c = candidates[i];

        // Re-calculate the combined vector with candidate weights
        const combinedRaw = add(
          multiply(lhVec, c.lastHour),
          multiply(wVec, c.weekly),
          multiply(qVec, c.query),
        );

        const combined = Array.isArray(combinedRaw)
          ? (combinedRaw as number[])
          : (combinedRaw as any).toArray?.() || [combinedRaw as number];

        // Robust parsing for targetVec
        let videoVec: number[] = [];
        try {
          if (Array.isArray(targetVec)) {
            videoVec = targetVec;
          } else if (typeof targetVec === "string") {
            const normalized = targetVec.replace(/^{/, "[").replace(/}$/, "]");
            videoVec = JSON.parse(normalized);
          }
        } catch (e) {
          console.error(`[Optimizer] Failed to parse target vector:`, e);
          continue;
        }

        if (videoVec.length > 0 && combined.length > 0) {
          // Check for zero vectors
          const isUserZero = combined.every((v: number) => v === 0);
          const isVideoZero = videoVec.every((v: number) => v === 0);

          if (!isUserZero && !isVideoZero) {
            const sim = cosineSimilarity(combined, videoVec);
            if (sim !== null && !isNaN(sim)) {
              candidateScores[i] += sim;
            }
          }
        }
      }
    }

    if (validLogsCount === 0) {
      return {
        success: false,
        error:
          "No logs with valid wearable data found. Please sync your devices and click more videos before optimizing.",
      };
    }

    // 5. Find the winner
    let maxIdx = 0;
    for (let i = 1; i < candidateScores.length; i++) {
      if (candidateScores[i] > candidateScores[maxIdx]) {
        maxIdx = i;
      }
    }

    bestWeights = candidates[maxIdx];

    await prisma.recommendationWeights.upsert({
      where: { id: 1 },
      update: bestWeights,
      create: { id: 1, ...bestWeights },
    });

    revalidatePath("/analytics/recommendations");

    return {
      success: true,
      weights: bestWeights,
      message: `Strategy optimized! (Based on ${validLogsCount} verified interactions). Weights: ${(bestWeights.lastHour * 100).toFixed(0)}% / ${(bestWeights.weekly * 100).toFixed(0)}% / ${(bestWeights.query * 100).toFixed(0)}%`,
    };
  } catch (error) {
    console.error("Optimization failed:", error);
    return { success: false, error: "Optimization process failed." };
  }
}
