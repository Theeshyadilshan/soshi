

import { getUserIdFromToken } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const userId = getUserIdFromToken(req);
    const body = await req.json();

    const workout = await prisma.workout.create({
      data: {
        userId,
        type: body.type,
        name: body.name,
        date: new Date(body.date),
        duration: body.duration,
        calories: body.calories,
        createdAt: new Date(),
      },
    });

    return NextResponse.json(workout, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to create workout" },
      { status: 500 }
    );
  }
}


export async function GET(req: Request) {
  try {
    const userId = getUserIdFromToken(req);
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");

    if (!type) {
      return NextResponse.json(
        { error: "Please provide a type query parameter" },
        { status: 400 }
      );
    }

    const workouts = await prisma.workout.findMany({
      where: {
        userId,
        type,
      },
      orderBy: {
        date: "asc",
      },
    });

    return NextResponse.json(workouts, { status: 200 });
  } catch (error: any) {
    console.error(error);

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to fetch workouts" },
      { status: 500 }
    );
  }
}


export async function DELETE(req: Request) {
  try {
    const userId = getUserIdFromToken(req);
    const { searchParams } = new URL(req.url);
    const id = Number(searchParams.get("id"));

    if (!id) {
      return NextResponse.json(
        { error: "Please provide an id query parameter" },
        { status: 400 }
      );
    }

    const workout = await prisma.workout.findUnique({
      where: { id },
    });

    if (!workout || workout.userId !== userId) {
      return NextResponse.json(
        { error: "Workout not found or unauthorized" },
        { status: 404 }
      );
    }

    await prisma.workout.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Deleted successfully" },
      { status: 200 }
    );
  } catch (error: any) {
    console.error(error);

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to delete workout" },
      { status: 500 }
    );
  }
}

