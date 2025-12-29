import prisma from "@/lib/prisma";
import { getLLM } from "@/lib/llm";
import { embeddings } from "@/lib/ai";

type DayRange = { start: Date; end: Date };

function getDayRange(date: Date): DayRange {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return { start, end };
}

function getSameWeekday(baseDate: Date, weeksAgo: number): Date {
  const date = new Date(baseDate);
  date.setDate(date.getDate() - weeksAgo * 7);
  return date;
}

export async function getWeeklyRoutineWithContext(userId: number) {
  const today = new Date();
  const dayNames = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];
  const todayName = dayNames[today.getDay()];

  // Dates
  const lastWeekDate = getSameWeekday(today, 1);
  const twoWeeksAgoDate = getSameWeekday(today, 2);

  // Ranges
  const lastWeekRange = getDayRange(lastWeekDate);
  const twoWeeksAgoRange = getDayRange(twoWeeksAgoDate);

  // ---- Fetch Data in Parallel ----
  const [
    lastWeekHealth,
    twoWeeksAgoHealth,
    lastWeekWorkout,
    twoWeeksAgoWorkout,
  ] = await Promise.all([
    prisma.healthData.findMany({
      where: {
        userId,
        date: { gte: lastWeekRange.start, lte: lastWeekRange.end },
      },
    }),
    prisma.healthData.findMany({
      where: {
        userId,
        date: { gte: twoWeeksAgoRange.start, lte: twoWeeksAgoRange.end },
      },
    }),
    prisma.workout.findMany({
      where: {
        userId,
        date: { gte: lastWeekRange.start, lte: lastWeekRange.end },
      },
    }),
    prisma.workout.findMany({
      where: {
        userId,
        date: { gte: twoWeeksAgoRange.start, lte: twoWeeksAgoRange.end },
      },
    }),
  ]);

  // ---- If all data is empty, return early ----
  if (
    lastWeekHealth.length === 0 &&
    twoWeeksAgoHealth.length === 0 &&
    lastWeekWorkout.length === 0 &&
    twoWeeksAgoWorkout.length === 0
  ) {
    return {
      today: todayName,
      lastWeek: { date: lastWeekDate, healthData: [], workouts: [] },
      twoWeeksAgo: { date: twoWeeksAgoDate, healthData: [], workouts: [] },
      aiContext: null,
      embeddedContent: null,
    };
  }

  // ---- Build Context Text ----
  const buildHealthText = (data: any[]) =>
    data.length
      ? data
          .map((h) => `• ${h.name}: ${h.value}${h.unit} (${h.type})`)
          .join("\n")
      : "No health data.";

  const buildWorkoutText = (data: any[]) =>
    data.length
      ? data
          .map(
            (w) =>
              `• ${w.name} (${w.type}), ${w.duration} min, ${w.calories} kcal`
          )
          .join("\n")
      : "No workouts.";

  const prompt = `
You are a health & fitness assistant.

Today is ${todayName}.

Compare the user's activity on the same weekday across weeks.

Last Week (${lastWeekDate.toDateString()}):
Health Data:
${buildHealthText(lastWeekHealth)}

Workouts:
${buildWorkoutText(lastWeekWorkout)}

Two Weeks Ago (${twoWeeksAgoDate.toDateString()}):
Health Data:
${buildHealthText(twoWeeksAgoHealth)}

Workouts:
${buildWorkoutText(twoWeeksAgoWorkout)}

Provide:
1. A short comparison summary
2. Improvements or declines
3. Health warnings if any
4. A simple recommendation for today
`;

  // ---- LLM Call ----
  const llm = getLLM();
  const aiResponse = await llm.invoke(prompt);
  const embeddedContent = await embeddings.embedQuery(
    JSON.stringify(aiResponse.content)
  );

  return {
    today: todayName,
    lastWeek: {
      date: lastWeekDate,
      healthData: lastWeekHealth,
      workouts: lastWeekWorkout,
    },
    twoWeeksAgo: {
      date: twoWeeksAgoDate,
      healthData: twoWeeksAgoHealth,
      workouts: twoWeeksAgoWorkout,
    },
    aiContext: aiResponse.content,
    embeddedContent,
  };
}
