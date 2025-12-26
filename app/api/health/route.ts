import { getUserIdFromToken } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const userId = getUserIdFromToken(req);
    const body = await req.json();

    const healthData = await prisma.healthData.create({
      data: {
        type: body.type,
        userId: userId,
        name: body.name,
        value: body.value,
        unit: body.unit,
        date: new Date(body.date),
      },
    });
    console.log(healthData);

    return NextResponse.json(healthData, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create health data" },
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

    const healthData = await prisma.healthData.findMany({
      where: {
        userId,
        type,
      },
      orderBy: { date: "asc" },
    });

    return NextResponse.json(healthData, { status: 200 });
  } catch (error: any) {
    console.log(error);

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to fetch health data" },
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

    const healthData = await prisma.healthData.findUnique({
      where: { id: id },
    });

    if (!healthData || healthData.userId !== userId) {
      return NextResponse.json(
        { error: "Health data not found or unauthorized" },
        { status: 404 }
      );
    }

    await prisma.healthData.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Deleted successfully" },
      { status: 200 }
    );
  } catch (error: any) {
    console.log(error);

    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.json(
      { error: "Failed to delete health data" },
      { status: 500 }
    );
  }
}
