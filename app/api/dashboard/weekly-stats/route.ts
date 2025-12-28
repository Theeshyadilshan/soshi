import { NextRequest, NextResponse } from "next/server";
import { getUserIdFromToken } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const userId = getUserIdFromToken(request);

    const now = new Date();

    // Get start of current week (Monday)
    const startOfWeek = new Date(now);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    // Fetch all workouts for the current week
    const workouts = await prisma.workout.findMany({
      where: {
        userId,
        date: {
          gte: startOfWeek,
        },
      },
      select: {
        date: true,
        calories: true,
      },
    });

    // Fetch calorie health data for the current week
    const calorieHealthData = await prisma.healthData.findMany({
      where: {
        userId,
        unit: "CALORIES",
        date: {
          gte: startOfWeek,
        },
      },
      select: {
        date: true,
        value: true,
      },
    });

    // Initialize chart data for all 7 days
    const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const chartData = daysOfWeek.map((day, index) => {
      const currentDay = new Date(startOfWeek);
      currentDay.setDate(startOfWeek.getDate() + index);

      return {
        day,
        date: currentDay,
        calories: 0,
        workouts: 0,
      };
    });

    // Aggregate workout data by day
    workouts.forEach((workout) => {
      const workoutDate = new Date(workout.date);
      const dayIndex = workoutDate.getDay();
      // Adjust for Monday start (0 = Sunday, 1 = Monday, etc.)
      const adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1;

      if (adjustedIndex >= 0 && adjustedIndex < 7) {
        chartData[adjustedIndex].calories += workout.calories;
        chartData[adjustedIndex].workouts += 1;
      }
    });

    // Aggregate health calorie data by day
    calorieHealthData.forEach((healthData) => {
      const healthDate = new Date(healthData.date);
      const dayIndex = healthDate.getDay();
      // Adjust for Monday start (0 = Sunday, 1 = Monday, etc.)
      const adjustedIndex = dayIndex === 0 ? 6 : dayIndex - 1;

      if (adjustedIndex >= 0 && adjustedIndex < 7) {
        chartData[adjustedIndex].calories += Math.round(healthData.value);
      }
    });

    // Remove the date field before sending response
    const responseData = chartData.map(({ date, ...rest }) => rest);

    return NextResponse.json({
      chartData: responseData,
    });
  } catch (error) {
    console.error("Weekly stats error:", error);
    return NextResponse.json(
      { error: "Failed to fetch weekly stats" },
      { status: 500 }
    );
  }
}