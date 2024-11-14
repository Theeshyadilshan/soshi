"use server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { uploadFile } from "@/lib/storage";
import {
  CreatePostFormData,
  createPostSchema,
} from "@/schema/createPostSchema";
import { getServerSession } from "next-auth";
import { z } from "zod";

export const createPost = async (data: CreatePostFormData) => {
  try {
    const session=await getServerSession(authOptions)

    if (!session?.user) {
        return { success: false, error: "User not authenticated" };
      }
    const validatedData = createPostSchema.parse(data);


    let imageUrl: string | null = null;
    if (validatedData.image) {
      imageUrl = (await uploadFile(validatedData.image)) || null;
    }

    const post = await prisma.post.create({
      data: {
        image: imageUrl,
        description: validatedData.description,
        user: { connect: { id: +session?.user.id } }
      },
    });
    return { success: true, post };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: error.errors.map((e) => e.message).join(", "),
      };
    }
    return { success: true, error: "Failed to create post" };
  }
};
export const getPosts=async()=>{
  try {
    const posts = await prisma.post.findMany({
      include: {
        user: true,
      },
    });
    
    return { success: true, posts };
  } catch (error) {
    return { success: true, error: "Failed to fetch posts" };
    
  }
}