import prisma from "@/lib/prisma";
import { getLLM } from "@/lib/llm";
import { embeddings, getEmbeddings } from "@/lib/ai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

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
              `• ${h.name}: ${h.value}${h.unit} (${
                h.type
              }) at ${h.date.toISOString()}`,
          )
          .join("\n")
      : "No health data recorded.";

  const workoutContext =
    workouts.length > 0
      ? workouts
          .map(
            (w) =>
              `• ${w.name} (${w.type}) for ${w.duration} min, burned ${
                w.calories
              } kcal at ${w.date.toISOString()}`,
          )
          .join("\n")
      : "No workouts recorded.";

  const systemMessage = new SystemMessage(`
        You are an AI that converts user activity and health metrics into a concise text video description.
        The output will be used to recommend relevant videos on a social media platform.
        Focus on:
        - Activity intensity
        - Mood/energy inferred from metrics
        - Interests hinted by behavior (e.g., cardio, yoga, gaming)
        Make the text clear, and suitable for generating embeddings for video recommendation.
        `);

  const humanMessage = new HumanMessage(`
        Here are the user's wearable metrics from the last hour:

        Health Data:
        ${healthContext}

        Workout Data:
        ${workoutContext}

        Generate a descriptive text for video recommendation.
        Do not give advice or warnings, just summarize activity/behavior in natural language.
        `);

  // ---- LLM Call ----
  const llm = getLLM();
  const aiResponse = await llm.invoke([systemMessage, humanMessage]);
  // const embeddedContent = await embeddings.embedQuery(
  //   JSON.stringify(aiResponse.content)
  // );

  const embeddedContent = await getEmbeddings(
    JSON.stringify(aiResponse.content),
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
