import { getUserIdFromToken } from "@/lib/auth";
import { db } from "@/lib/firebase-admin";
import prisma from "@/lib/prisma";
import axios from "axios";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const userId = getUserIdFromToken(req);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get predictAs from query parameters
    const url = new URL(req.url);
    const predictAs = parseInt(url.searchParams.get("predictAs") || "0");

    let predicted_class;

    if (predictAs === 0) {
      const body = await req.json();
      const { bvp, eda, hr, temp } = body;

      if (
        bvp === undefined ||
        eda === undefined ||
        hr === undefined ||
        temp === undefined
      ) {
        return NextResponse.json(
          { error: "Missing required fields" },
          { status: 400 }
        );
      }

      await prisma.physiologicalSignal.create({
        data: {
          userId,
          bvp,
          eda,
          hr,
          temp,
        },
      });
      const records = await prisma.physiologicalSignal.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 64,
      });

      const signals = records
        .reverse()
        .map((r) => [r.bvp, r.eda, r.hr, r.temp]);

      const aiResponse = await axios.post(`${process.env.AI_URL}/predict`, {
        signals,
      });

      predicted_class = aiResponse.data.predicted_class;
    } else {
      // Use manual classification
      predicted_class = predictAs - 1;
    }
    if (predicted_class == 1) {
      await db.ref(`messages/${userId}/${Date.now()}`).set({
        name: userId || "Anonymous",
        predicted_class,
      });
    }

    return NextResponse.json({ predicted_class }, { status: 201 });
  } catch (error) {
    console.error("POST /physiological-signals error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const userId = getUserIdFromToken(req);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch last 64 signals with their IDs
    const records = await prisma.physiologicalSignal.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 64,
    });

    // Return full signal objects including IDs
    const signals = records.reverse().map((r) => ({
      id: r.id,
      bvp: r.bvp,
      eda: r.eda,
      hr: r.hr,
      temp: r.temp,
      createdAt: r.createdAt,
    }));

    return NextResponse.json({
      status: "success",
      signals,
      count: signals.length,
    });
  } catch (error) {
    console.error("GET /physiological-signals error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const userId = getUserIdFromToken(req);

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the signal id from query parameters
    const url = new URL(req.url);
    const id = url.searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing signal id" }, { status: 400 });
    }

    // Make sure the signal belongs to the user
    const existingSignal = await prisma.physiologicalSignal.findUnique({
      where: { id },
    });

    if (!existingSignal) {
      return NextResponse.json({ error: "Signal not found" }, { status: 404 });
    }

    if (existingSignal.userId !== userId) {
      return NextResponse.json(
        { error: "Unauthorized to delete this signal" },
        { status: 403 }
      );
    }

    // Delete the signal
    await prisma.physiologicalSignal.delete({
      where: { id },
    });

    return NextResponse.json({
      status: "success",
      message: "Signal deleted successfully",
    });
  } catch (error) {
    console.error("DELETE /physiological-signals error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
