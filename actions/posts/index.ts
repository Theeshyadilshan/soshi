"use server";

import { authOptions } from "@/lib/authOptions";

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
    let imageKey: string | null = null;
    if (validatedData.image) {
      const uploadResult = await uploadFile(validatedData.image);
      imageUrl = uploadResult.url || null;
      imageKey = uploadResult.key || null;
    }

    const post = await prisma.post.create({
      data: {
        image: imageUrl,
        imageKey: imageKey,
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
export const getPostById = async (id: number) => {
  try {
    const post = await prisma.post.findFirstOrThrow({
      where: { id },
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
        PostCommentLike: true,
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
      },
    });

    return { success: true, message: "Reply added.", reply: newReply };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const getCommentReplies = async (
  commentId: number,
  skip: number,
  take: number
) => {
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
        createdAt: "desc",
      },
      skip,
      take,
    });

    return { success: true, replies };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
export const deleteCommentReply = async (replyId: number) => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;
  const isAdmin = session.user.isAdmin;

  try {
    const reply = await prisma.postCommentReply.findUnique({
      where: { id: replyId },
    });

    if (!reply) {
      return { success: false, error: "Reply not found" };
    }

    if (reply.userId !== userId && !isAdmin) {
      return { success: false, error: "Not authorized to delete this reply" };
    }

    const deletedReply = await prisma.postCommentReply.delete({
      where: {
        id: replyId,
        userId: reply.userId,
      },
    });

    return { success: true, deletedReply };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const deletePostComment = async (commentId: number) => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;

  const isAdmin = session.user.isAdmin;

  try {
    const comment = await prisma.postComment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      return { success: false, error: "Comment not found" };
    }

    if (comment.userId !== userId && !isAdmin) {
      return { success: false, error: "Not authorized to delete this comment" };
    }

    const deletedComment = await prisma.postComment.delete({
      where: {
        id: commentId,
        userId: comment.userId,
      },
    });

    return { success: true, deletedComment };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
export const updatePostDescriptionAction = async (
  postId: number,
  newDescription: string
) => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;

  try {
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return { success: false, error: "Post not found" };
    }

    if (post.userId !== userId) {
      return { success: false, error: "Not authorized to update this post" };
    }

    const updatedPost = await prisma.post.update({
      where: { id: postId },
      data: { description: newDescription },
    });

    return { success: true, updatedPost };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const toggleBlockPostAction = async (postId: number) => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const isAdmin = session.user.isAdmin;

  try {
    if (!isAdmin) {
      return {
        success: false,
        error: "Not authorized to toggle block on this post",
      };
    }

    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return { success: false, error: "Post not found" };
    }

    const toggledPost = await prisma.post.update({
      where: { id: postId },
      data: { isBlocked: !post.isBlocked },
    });

    return { success: true, toggledPost };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const deletePostAction = async (postId: number) => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;
  const isAdmin = session.user.isAdmin;

  try {
    const post = await prisma.post.findUnique({
      where: { id: postId },
    });

    if (!post) {
      return { success: false, error: "Post not found" };
    }

    if (post.userId !== userId && !isAdmin) {
      return { success: false, error: "Not authorized to delete this post" };
    }
    const deletedPost = await prisma.post.delete({
      where: { id: postId },
    });

    return { success: true, deletedPost };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const getUsersPosts = async (userId: number) => {
  try {
    const posts = await prisma.post.findMany({
      where: { userId },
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
    return { success: false, error: "Failed to fetch video", posts: [] };
  }
};
