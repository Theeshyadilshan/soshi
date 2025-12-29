import { getUserIdFromToken } from "@/lib/auth";
import { getLastHourActivityWithContext } from "./last-hour-activity";
import { getWeeklyRoutineWithContext } from "./weekly-routine";
import prisma from "@/lib/prisma"; // import enum
import { EmbeddingType, Prisma } from "@prisma/client";

export async function POST(req: Request) {
  try {
    const userId = getUserIdFromToken(req);

    const [lastHourData, weeklyData] = await Promise.all([
      getLastHourActivityWithContext(userId),
      getWeeklyRoutineWithContext(userId),
    ]);

    const embeddingsToSave: Prisma.UserEmbeddingsCreateManyInput[] = [];

    if (lastHourData.embeddedContent) {
      embeddingsToSave.push({
        userId,
        type: EmbeddingType.LAST_HOUR_ACTIVITY, 
        embedding: lastHourData.embeddedContent,
      });
    }

    if (weeklyData.embeddedContent) {
      embeddingsToSave.push({
        userId,
        type: EmbeddingType.WEEKLY_ROUTINE, 
        embedding: weeklyData.embeddedContent,
      });
    }

    if (embeddingsToSave.length > 0) {
      await prisma.userEmbeddings.createMany({
        data: embeddingsToSave,
        skipDuplicates: true,
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        lastHourContext: lastHourData.aiContext,
        weeklyContext: weeklyData.aiContext,
      }),
      { status: 200 }
    );
  } catch (err) {
    console.error(err);
    return new Response(
      JSON.stringify({ success: false, error: "Failed to save embeddings" }),
      { status: 500 }
    );
  }
}
