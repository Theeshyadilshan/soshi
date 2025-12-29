import prisma from "@/lib/prisma";
import { getLLM } from "@/lib/llm";
import { embeddings } from "@/lib/ai";

/**
 * Get last hour activity and generate LLM context
 */
export async function getLastHourActivityWithContext(userId: number) {
  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

  // ---- Fetch Data ----
  const [healthData, workouts] = await Promise.all([
    prisma.healthData.findMany({
      where: {
        userId,
        date: {
          gte: oneHourAgo,
          lte: now,
        },
      },
      orderBy: { date: "desc" },
    }),

    prisma.workout.findMany({
      where: {
        userId,
        date: {
          gte: oneHourAgo,
          lte: now,
        },
      },
      orderBy: { date: "desc" },
    }),
  ]);

  // ---- Check if there is any data ----
  if (healthData.length === 0 && workouts.length === 0) {
    // No data, return empty
    return {
      from: oneHourAgo,
      to: now,
      healthData: [],
      workouts: [],
      aiContext: null,
      embeddedContent: null,
    };
  }

  // ---- Build Context Text ----
  const healthContext =
    healthData.length > 0
      ? healthData
          .map(
            (h) =>
              `• ${h.name}: ${h.value}${h.unit} (${h.type}) at ${h.date.toISOString()}`
          )
          .join("\n")
      : "No health data recorded.";

  const workoutContext =
    workouts.length > 0
      ? workouts
          .map(
            (w) =>
              `• ${w.name} (${w.type}) for ${w.duration} min, burned ${w.calories} kcal at ${w.date.toISOString()}`
          )
          .join("\n")
      : "No workouts recorded.";

  const prompt = `
You are a health and fitness assistant.

Analyze the user's last 1 hour activity and give a short summary and recommendation.

Health Data:
${healthContext}

Workout Data:
${workoutContext}

Give:
1. A short summary
2. Any warning if values are unusual
3. A simple recommendation
`;

  // ---- LLM Call ----
  const llm = getLLM();
  const aiResponse = await llm.invoke(prompt);
  const embeddedContent = await embeddings.embedQuery(
    JSON.stringify(aiResponse.content)
  );

  return {
    from: oneHourAgo,
    to: now,
    healthData,
    workouts,
    aiContext: aiResponse.content,
    embeddedContent,
  };
}
