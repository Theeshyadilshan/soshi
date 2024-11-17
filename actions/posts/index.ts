"use server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { uploadFile } from "@/lib/storage";
import { formatError } from "@/lib/utils";
import {
  CreatePostFormData,
  createPostSchema,
} from "@/schema/createPostSchema";
import { getServerSession } from "next-auth";

export const createPostAction = async (data: CreatePostFormData) => {
  try {
    const session = await getServerSession(authOptions);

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
        user: { connect: { id: +session?.user.id } },
      },
      include: {
        user: true,
        likes: true,
        disLikes: true,
      },
    });
    return { success: true, post };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
export const getPostsAction = async () => {
  try {
    const posts = await prisma.post.findMany({
      include: {
        user: true,
        likes: true,
        disLikes: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return { success: true, posts };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
export const toggleLike = async (postId: number) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;

    const existingLike = await prisma.postLike.findUnique({
      where: {
        postId_userId: { postId, userId },
      },
    });

    if (existingLike) {
      await prisma.postLike.delete({
        where: {
          id: existingLike.id,
        },
      });
    } else {
      await prisma.postDisLike.deleteMany({
        where: {
          postId,
          userId,
        },
      });
      await prisma.postLike.create({
        data: {
          postId,
          userId,
        },
      });
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const toggleDisLike = async (postId: number) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;
    const existingDisLike = await prisma.postDisLike.findUnique({
      where: {
        postId_userId: { postId, userId },
      },
    });

    if (existingDisLike) {
      await prisma.postDisLike.delete({
        where: {
          id: existingDisLike.id,
        },
      });
    } else {
      await prisma.postLike.deleteMany({
        where: {
          postId,
          userId,
        },
      });

      await prisma.postDisLike.create({
        data: {
          postId,
          userId,
        },
      });
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
export const createPostComment = async (postId: number, comment: string) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }
    const userId = +session.user.id;

    const postComment = await prisma.postComment.create({
      data: {
        comment,
        // user: { connect: { id: userId } },
        // post:{ connect: { id: postId } }
        userId,
        postId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username:true,
            image:true
          },
        },
      },
    });
    return { success: true, postComment };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
export const getPostComments = async (postId: number) => {
  try {
    const comments = await prisma.postComment.findMany({
      where: {
        postId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true, 
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return { success: true, comments };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
