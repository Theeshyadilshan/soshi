"use server";

import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { connectSocketWithSession } from "@/lib/socket";
import { uploadFile } from "@/lib/storage";
import { formatError } from "@/lib/utils";
import axios from "axios";
import { getServerSession } from "next-auth";
import { setTimeout } from "node:timers/promises";

interface BunnyCreateResponse {
  guid: string;
}

interface UploadResult {
  success: boolean;
  message: string;
}
const createVideoId = async (libraryId: string, fileName: string) => {
  try {
    const createResponse = await axios.post<BunnyCreateResponse>(
      `https://video.bunnycdn.com/library/${libraryId}/videos`,
      { title: fileName || "Untitled Video" },
      {
        headers: {
          AccessKey: process.env.BUNNY_API_KEY,
          "Content-Type": "application/json",
        },
      }
    );

    const videoId = createResponse.data.guid;
    // const videoId = `${Math.random()}`;
    return videoId;
  } catch (error) {
    console.error("Error creating video ID:", error);
    throw error;
  }
};

export async function uploadBunnyVideo(
  formData: FormData,
  libraryId: string,
  videoId: string,
  userId: number
): Promise<UploadResult> {
  const file = formData.get("file");

  if (!(file instanceof File)) {
    throw new Error("No file provided or invalid file");
  }

  const fileBuffer = Buffer.from(await file.arrayBuffer());

  try {
    await axios.put(
      `https://video.bunnycdn.com/library/${libraryId}/videos/${videoId}`,
      fileBuffer,
      {
        headers: {
          AccessKey: process.env.BUNNY_API_KEY,
          "Content-Type": "application/octet-stream",
        },
      }
    );

    // await setTimeout(20000);

    await prisma.video.update({
      where: { videoId },
      data: { isUploading: false },
    });

    const socket = await connectSocketWithSession();

    socket.emit("video-process", {
      success: true,
      videoId,
      channel: userId,
    });

    return { success: true, message: "Video uploaded successfully" };
  } catch (error: any) {
    throw error;
  }
}

export async function uploadVideo(formData: FormData) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }
  const title = formData.get("title") as string | null;
  const description = formData.get("description") as string | null;
  const thumbnail = formData.get("thumbnail") as File | null;

  if (!title || !description) {
    return { success: false, error: "Title and Description are required" };
  }
  try {
    const libraryId = process.env.BUNNY_VIDEO_LIBRARY_ID!;
    const videoId = await createVideoId(libraryId, title);
    const thumbnailUrl = await uploadFile(thumbnail!);

    const video = await prisma.video.create({
      data: {
        videoId: videoId,
        thumbnail: thumbnailUrl!,
        title,
        description,
        user: {
          connect: { id: Number(session?.user.id) },
        },
      },
    });
    uploadBunnyVideo(formData, libraryId, videoId, Number(session?.user.id));

    return { success: true, message: "Video uploaded successfully", video };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
}
export async function getProcessingVideo() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  try {
    const videos = await prisma.video.findMany({
      where: {
        userId: Number(session.user.id),
      },
    });

    const processingVideo = videos.find((video) => video.isUploading);

    if (processingVideo) {
      return { success: true, video: processingVideo };
    } else {
      return { success: true, video: null };
    }
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch processing video",
    };
  }
}

export async function getVideos() {
  try {
    const videos = await prisma.video.findMany({
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });

    return { success: true, videos };
  } catch (error) {
    return { success: false, error: "Failed to fetch videos" };
  }
}
export async function getVideoById(videoId: string) {
  try {
    const video = await prisma.video.findFirstOrThrow({
      where: { videoId },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });

    return { success: true, video };
  } catch (error) {
    return { success: false, error: "Failed to fetch videos" };
  }
}
export async function addAViewVideoById(videoId: string) {
  try {
    const video = await prisma.video.update({
      where: { videoId },
      data: {
        views: { increment: 1 },
      },
    });

    return { success: true, video };
  } catch (error) {
    console.error("Failed to increment video views:", error);
    return { success: false, error: "Failed to increment video views" };
  }
}
export async function getLikesAndDislikesVideoById(videoId: string) {
  try {
    const likes = await prisma.videoLike.findMany({ where: { videoId } });
    const disLikes = await prisma.videoDisLike.findMany({ where: { videoId } });
    return { success: true, data: { likes, disLikes } };
  } catch (error) {
    return { success: false, error: "Failed to get likes and dislikes" };
  }
}

export const toggleVideoLike = async (videoId: string) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;

    const existingLike = await prisma.videoLike.findUnique({
      where: {
        videoId_userId: { videoId, userId },
      },
    });

    if (existingLike) {
      await prisma.videoLike.delete({
        where: {
          id: existingLike.id,
        },
      });
    } else {
      await prisma.videoDisLike.deleteMany({
        where: {
          videoId,
          userId,
        },
      });

      await prisma.videoLike.create({
        data: {
          videoId,
          userId,
        },
      });
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
export const toggleVideoDisLike = async (videoId: string) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;

    const existingDisLike = await prisma.videoDisLike.findUnique({
      where: {
        videoId_userId: { videoId, userId },
      },
    });

    if (existingDisLike) {
      await prisma.videoDisLike.delete({
        where: {
          id: existingDisLike.id,
        },
      });
    } else {
      await prisma.videoLike.deleteMany({
        where: {
          videoId,
          userId,
        },
      });

      await prisma.videoDisLike.create({
        data: {
          videoId,
          userId,
        },
      });
    }

    return { success: true };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};
export const createVideoComment = async (videoId: string, comment: string) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;

    const videoComment = await prisma.videoComment.create({
      data: {
        comment,
        userId,
        videoId,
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
        likes: true,
      },
    });

    return { success: true, videoComment };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const getVideoComments = async (videoId: string, skip = 0, take = 10) => {
  try {
    const comments = await prisma.videoComment.findMany({
      where: {
        videoId,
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
        likes: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take,
    });

    const totalComments = await prisma.videoComment.count({ where: { videoId } });

    return { success: true, comments, totalComments };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const toggleVideoCommentLike = async (commentId: number) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;

    const existingLike = await prisma.videoCommentLike.findFirst({
      where: {
        userId,
        commentId,
      },
    });

    if (existingLike) {
      await prisma.videoCommentLike.delete({
        where: { id: existingLike.id },
      });

      return { success: true, message: "Like removed." };
    } else {
      await prisma.videoCommentLike.create({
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
export const deleteVideoComment = async (commentId: number) => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;
  const isAdmin = session.user.isAdmin;

  try {
    const comment = await prisma.videoComment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      return { success: false, error: "Comment not found" };
    }

    if (comment.userId !== userId && !isAdmin) {
      return { success: false, error: "Not authorized to delete this comment" };
    }

    const deletedComment = await prisma.videoComment.delete({
      where: {
        id: commentId,
      },
    });

    return { success: true, deletedComment };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};


export const addVideoCommentReply = async (commentId: number, reply: string) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;

    if (!reply.trim()) {
      return { success: false, error: "Reply content cannot be empty." };
    }

    const newReply = await prisma.videoCommentReply.create({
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

export const getVideoCommentReplies = async (
  commentId: number,
  skip: number,
  take: number
) => {
  try {
    const replies = await prisma.videoCommentReply.findMany({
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

export const deleteVideoCommentReply = async (replyId: number) => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;
  const isAdmin = session.user.isAdmin;

  try {
    const reply = await prisma.videoCommentReply.findUnique({
      where: { id: replyId },
    });

    if (!reply) {
      return { success: false, error: "Reply not found" };
    }

    if (reply.userId !== userId && !isAdmin) {
      return { success: false, error: "Not authorized to delete this reply" };
    }

    const deletedReply = await prisma.videoCommentReply.delete({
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


