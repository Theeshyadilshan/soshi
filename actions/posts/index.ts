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
        PostCommentLike:true
      },
    });
    return { success: true, postComment };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
export const getPostComments = async (postId: number, skip = 0, take = 10) => {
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
        PostCommentLike: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take,
    });

    const totalComments = await prisma.postComment.count({ where: { postId } });

    return { success: true, comments, totalComments };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
export const togglePostCommentLike = async (commentId: number) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;
    const existingLike = await prisma.postCommentLike.findFirst({
      where: {
        userId,
        commentId,
      },
    });

    if (existingLike) {
      await prisma.postCommentLike.delete({
        where: {
          id: existingLike.id,
        },
      });

      return { success: true, message: "Like removed." };
    } else {
      await prisma.postCommentLike.create({
        data: {
          userId,
          commentId,
        },
      });

      return { success: true, message: "Like added." };
    }
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const addCommentReply = async (commentId: number, reply: string) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;

    if (!reply.trim()) {
      return { success: false, error: "Reply content cannot be empty." };
    }

    const newReply = await prisma.postCommentReply.create({
      data: {
        commentId,
        userId,
        reply,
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
      }
    });

    return { success: true, message: "Reply added.", reply:newReply };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const getCommentReplies = async (commentId: number, skip: number, take: number) => {
  try {
    const replies = await prisma.postCommentReply.findMany({
      where: {
        commentId,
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
      skip, 
      take, 
    });

    return { success: true, replies };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};


