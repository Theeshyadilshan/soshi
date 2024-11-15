"use server";
import  prisma  from "@/lib/prisma"; 
import { formatError } from "@/lib/utils";
import { LoginFormData, loginSchema } from "@/schema/signInSchema";
import { SignUpFormData, signUpSchema } from "@/schema/signUpSchema";
import bcrypt from "bcrypt"; 
import { z } from "zod";

export const signUpUser = async (data: SignUpFormData) => {
  try {
    const validatedData = signUpSchema.parse(data);
    const { name, username, email, password } = validatedData;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        username,
        email,
        password: hashedPassword,
      },
    });
    return { success: true, user };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const signInUser = async (data: LoginFormData) => {
    try {
      const validatedData = loginSchema.parse(data);
      const { email, password } = validatedData;
  
      const user = await prisma.user.findUnique({
        where: { email },
      });
  
      if (!user) {
        return { success: false, error: "User not found" };
      }
  
      const isPasswordValid = await bcrypt.compare(password, user.password);
  
      if (!isPasswordValid) {
        return { success: false, error: "Invalid credentials" };
      }
  
      return { success: true, user };
    } catch (error) {
      return { success: false, error: formatError(error) };
    }
  };