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
