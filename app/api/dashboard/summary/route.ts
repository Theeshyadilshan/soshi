import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromToken } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { PrismaClient } from "@prisma/client";


export async function GET(request: NextRequest) {
  try {
    const userId = getUserIdFromToken(request);

    const now = new Date();
    const startOfToday = new Date(now.setHours(0, 0, 0, 0));
    const endOfToday = new Date(now.setHours(23, 59, 59, 999));

    // Get start of current week (Monday)
    const startOfWeek = new Date(now);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    // Total workouts this week
    const totalWorkouts = await prisma.workout.count({
      where: {
        userId,
        date: {
          gte: startOfWeek,
        },
      },
    });

    // Calories burned this week
    const workoutsThisWeek = await prisma.workout.findMany({
      where: {
        userId,
        date: {
          gte: startOfWeek,
        },
      },
      select: {
        calories: true,
      },
    });

    const caloriesBurned = workoutsThisWeek.reduce(
      (sum, workout) => sum + workout.calories,
      0
    );

    const calorieHealthData = await prisma.healthData.findMany({
      where: {
        userId,
        unit: "CALORIES",
        date: {
          gte: startOfWeek,
        },
      },
      select: {
        value: true,
      },
    });

    const healthCalories = calorieHealthData.reduce(
      (sum, data) => sum + data.value,
      0
    );

    // Total calories = workouts + health data
    const totalCaloriesBurned = caloriesBurned + healthCalories;

    // Average heart rate today
    const heartRateData = await prisma.healthData.findMany({
      where: {
        userId,
        type: "HEART_RATE",
        date: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
      select: {
        value: true,
      },
    });

    const avgHeartRate =
      heartRateData.length > 0
        ? Math.round(
            heartRateData.reduce((sum, data) => sum + data.value, 0) /
              heartRateData.length
          )
        : 0;

    // Steps today (latest entry or sum)
    const stepsData = await prisma.healthData.findFirst({
      where: {
        userId,
        type: "STEPS",
        date: {
          gte: startOfToday,
          lte: endOfToday,
        },
      },
      orderBy: {
        date: "desc",
      },
      select: {
        value: true,
      },
    });

    const stepsToday = stepsData ? Math.round(stepsData.value) : 0;

    // Active minutes this week (sum of workout durations)
    const activeMinutes = workoutsThisWeek.reduce(
      (sum, workout) => sum + (workout as any).duration || 0,
      0
    );

    // Fetch full workout data for active minutes calculation
    const workoutsForMinutes = await prisma.workout.findMany({
      where: {
        userId,
        date: {
          gte: startOfWeek,
        },
      },
      select: {
        duration: true,
      },
    });

    const totalActiveMinutes = workoutsForMinutes.reduce(
      (sum, workout) => sum + workout.duration,
      0
    );

    // Calculate achievements
    const achievements = await calculateAchievements(userId, prisma);

    // Get recent activities (last 5 combined)
    const recentWorkouts = await prisma.workout.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 3,
      select: {
        name: true,
        date: true,
        duration: true,
      },
    });

    const recentHealth = await prisma.healthData.findMany({
      where: { userId },
      orderBy: { date: "desc" },
      take: 3,
      select: {
        name: true,
        date: true,
        value: true,
        unit: true,
      },
    });

    // Combine and sort activities
    const recentActivities = [
      ...recentWorkouts.map((w) => ({
        type: "workout",
        name: w.name,
        date: w.date.toISOString(),
        value: `${w.duration} min`,
      })),
      ...recentHealth.map((h) => ({
        type: "health",
        name: h.name,
        date: h.date.toISOString(),
        value: `${h.value} ${h.unit}`,
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);

    return NextResponse.json({
      totalWorkouts,
      caloriesBurned: totalCaloriesBurned,
      avgHeartRate,
      stepsToday,
      activeMinutes: totalActiveMinutes,
      weeklyProgress: {
        workoutGoal: 15,
        calorieGoal: 3500,
        stepGoal: 10000,
      },
      achievements,
      recentActivities,
    });
  } catch (error) {
    console.error("Dashboard summary error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard summary" },
      { status: 500 }
    );
  }
}

// Helper function to calculate achievements
async function calculateAchievements(userId: number, prisma: PrismaClient) {
  const achievements: string[] = [];
  const now = new Date();

  // Check for 7-day streak
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);
    return date;
  });

  let hasStreak = true;
  for (const date of last7Days) {
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const workoutCount = await prisma.workout.count({
      where: {
        userId,
        date: {
          gte: date,
          lte: endOfDay,
        },
      },
    });

    if (workoutCount === 0) {
      hasStreak = false;
      break;
    }
  }

  if (hasStreak) {
    achievements.push("7 Day Streak! 🔥");
  }

  // Check for new personal record (most calories in a single workout)
  const topWorkout = await prisma.workout.findFirst({
    where: { userId },
    orderBy: { calories: "desc" },
    take: 1,
  });

  if (topWorkout) {
    const recentTopWorkout = await prisma.workout.findFirst({
      where: {
        userId,
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
        },
      },
      orderBy: { calories: "desc" },
      take: 1,
    });

    if (
      recentTopWorkout &&
      recentTopWorkout.id === topWorkout.id &&
      topWorkout.calories >= 500
    ) {
      achievements.push(`New PR: ${topWorkout.name} 🏃`);
    }
  }

  // Check for milestone achievements
  const totalWorkouts = await prisma.workout.count({
    where: { userId },
  });

  if (totalWorkouts >= 50 && totalWorkouts < 55) {
    achievements.push("50 Workouts Complete! 💪");
  } else if (totalWorkouts >= 100 && totalWorkouts < 105) {
    achievements.push("100 Workouts Milestone! 🎉");
  }

  return achievements;
}
