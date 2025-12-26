import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "@/lib/prisma";
import { loginSchema } from "@/schema/signInSchema";
import { formatError } from "@/lib/utils";

const JWT_SECRET = process.env.JWT_SECRET || "supersecretkey";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedData = loginSchema.parse(body);
    const { email, password } = validatedData;

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: "100d" }
    );

    const { password: _, ...safeUser } = user;
    const userWithToken = { ...safeUser, token };

    return NextResponse.json({
      success: true,
      user: userWithToken,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: formatError(error) },
      { status: 400 }
    );
  }
}
