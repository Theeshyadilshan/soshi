"use server";

import { authOptions } from "@/lib/authOptions";

import prisma from "@/lib/prisma";
import { connectSocketWithSession } from "@/lib/socket";
import { deleteFile, uploadFile } from "@/lib/storage";
import { formatError } from "@/lib/utils";
import axios from "axios";
import { getServerSession } from "next-auth";
import { htmlToText } from "html-to-text";
import {
  deleteVideoEmbeddingsByVideoId,
  generateAndStoreVideoEmbedding,
  getCalculatedUserEmbedding,
  searchSimilarVideosForVideo,
  searchSimilarVideosHomepage,
  updateVideoEmbedding,
} from "@/lib/ai";
import { setTimeout } from "timers/promises";

interface BunnyCreateResponse {
  guid: string;
}

interface UploadResult {
  success: boolean;
  message: string;
}

const deleteVideoBunnyStream = async (libraryId: string, videoId: string) => {
  try {
    const response = await axios.delete(
      `https://video.bunnycdn.com/library/${libraryId}/videos/${videoId}`,
      {
        headers: {
          AccessKey: process.env.BUNNY_API_KEY as string,
        },
      },
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting video:", error);
    throw error;
  }
};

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
      },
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
  userId: number,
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
      },
    );

    // await setTimeout(20000);

    await prisma.video.update({
      where: { videoId },
      data: { isUploading: false },
    });

    // const socket = await connectSocketWithSession();
    // socket.emit("video-process", {
    //   success: true,
    //   videoId,
    //   channel: userId,
    // });

    return { success: true, message: "Video uploaded successfully" };
  } catch (error: any) {
    console.log(error);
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
  const libraryId = process.env.BUNNY_VIDEO_LIBRARY_ID!;
  const videoId = await createVideoId(libraryId, title);
  try {
    const thumbnailUrl = await uploadFile(thumbnail!);
    const text = `Title: ${title} Description : ${htmlToText(description)}`;

    const video = await prisma.video.create({
      data: {
        videoId: videoId,
        thumbnail: thumbnailUrl.url!,
        thumbnailKey: thumbnailUrl.key,
        title,
        description,
        user: {
          connect: { id: Number(session?.user.id) },
        },
      },
    });

    console.log("started generating embeddings");
    await generateAndStoreVideoEmbedding(videoId, text);
    console.log("finished generating embeddings");

    await uploadBunnyVideo(
      formData,
      libraryId,
      videoId,
      Number(session?.user.id),
    );

    return { success: true, message: "Video uploaded successfully", video };
  } catch (error) {
    await prisma.video.delete({ where: { videoId } });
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

export async function getVideos(page: number = 1, limit: number = 20) {
  const session = await getServerSession(authOptions);
  const skip = (page - 1) * limit;

  try {
    // Get total video count for videos where isUploading is false
    const totalVideos = await prisma.video.count({
      where: {
        isUploading: false,
      },
    });

    // If user is not logged in
    if (!session?.user) {
      const videos = await prisma.video.findMany({
        where: {
          isUploading: false,
        },
        include: {
          user: {
            select: {
              name: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      });
      const totalPages = Math.ceil(totalVideos / limit);

      return {
        success: true,
        videos,
        totalItems: totalVideos,
        totalPages,
        currentPage: page,
      };
    }

    // Logged-in user
    const historyRes = await retrieveUnique();
    if (
      !historyRes.success ||
      !Array.isArray(historyRes.uniqueLast4WithVideo) ||
      historyRes.uniqueLast4WithVideo.length === 0
    ) {
      const videos = await prisma.video.findMany({
        where: {
          isUploading: false,
        },
        include: {
          user: {
            select: {
              name: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      });

      const totalPages = Math.ceil(totalVideos / limit);

      return {
        success: true,
        videos,
        totalItems: totalVideos,
        totalPages,
        currentPage: page,
      };
    }

    const fullText = historyRes.uniqueLast4WithVideo
      .map(
        (video) =>
          `Title: ${video.title} Description: ${htmlToText(
            video.description,
          )} \n`,
      )
      .join("");

    const similarVideos = await searchSimilarVideosHomepage(
      fullText,
      Number(session.user.id),
      limit,
      page,
    );

    const similarIds = similarVideos.results.map((v) => v.videoid);

    const videos = await prisma.video.findMany({
      where: {
        videoId: { in: similarIds },
        isUploading: false,
      },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });

    const videoMap = new Map(videos.map((video) => [video.videoId, video]));
    const orderedVideos = similarIds
      .map((id) => videoMap.get(id))
      .filter((video) => video !== undefined);

    return {
      success: true,
      videos: orderedVideos,
      totalItems: similarVideos.totalItems,
      totalPages: similarVideos.totalPages,
      currentPage: similarVideos.currentPage,
    };
  } catch (error) {
    console.error("Failed to fetch videos:", error);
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

export const getVideoComments = async (
  videoId: string,
  skip = 0,
  take = 10,
) => {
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

    const totalComments = await prisma.videoComment.count({
      where: { videoId },
    });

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

export const addVideoCommentReply = async (
  commentId: number,
  reply: string,
) => {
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
  take: number,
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

export const getVideoRecommendationsForVideo = async (videoId: string) => {
  try {
    const video = await prisma.video.findUniqueOrThrow({
      where: { videoId },
    });
    const text = `Title: ${video.title} Description : ${htmlToText(
      video.description,
    )}`;
    const res = await searchSimilarVideosForVideo(text, 15, videoId);
    const videoIds = res.map((emb) => emb.videoid);
    const recommendedVideos = await prisma.video.findMany({
      where: {
        videoId: {
          in: videoIds,
        },
        isUploading: false,
      },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
    });
    const videoMap = new Map(
      recommendedVideos.map((video) => [video.videoId, video]),
    );
    const orderedVideos = videoIds
      .map((id) => videoMap.get(id))
      .filter((video) => video !== undefined);
    return { success: true, recommendedVideos: orderedVideos };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export async function createVideoHistory(videoId: string) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;
  try {
    const history = await prisma.videoHistory.create({
      data: {
        userId,
        videoId,
      },
    });

    // Log recommendation click if it was recently recommended
    const recentImpression = await prisma.recommendationLog.findFirst({
      where: {
        userId,
        videoId,
        type: "IMPRESSION",
        createdAt: { gte: new Date(Date.now() - 10 * 60 * 1000) }, // Last 10 mins
      },
    });

    if (recentImpression) {
      // Calculate user embedding at the time of click
      const historyRes = await retrieveUnique();
      let fullText = "";
      if (
        historyRes.success &&
        Array.isArray(historyRes.uniqueLast4WithVideo)
      ) {
        fullText = historyRes.uniqueLast4WithVideo
          .map(
            (video: any) =>
              `Title: ${video.title} Description: ${htmlToText(
                video.description,
              )} \n`,
          )
          .join("");
      }

      const embeddings = await getCalculatedUserEmbedding(userId, fullText);

      await prisma.recommendationLog.create({
        data: {
          userId,
          videoId,
          type: "CLICK",
          combinedEmbedding: embeddings.combined,
          queryEmbedding: embeddings.query,
          lastHourEmbedding: embeddings.lastHour,
          weeklyEmbedding: embeddings.weekly,
        },
      });
    }

    return { success: true, history };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
}
export const retrieveUnique = async () => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;
  try {
    const uniqueLast4WithVideo: any[] = await prisma.$queryRawUnsafe(
      `
      WITH ranked_history AS (
        SELECT 
          vh.*, 
          v."title", 
          v."description", 
          v."videoId" AS "videoVideoId", 
          v."thumbnail", 
          v."views", 
          v."createdAt",
          ROW_NUMBER() OVER (PARTITION BY vh."videoId" ORDER BY vh.id DESC) AS rn
        FROM "VideoHistory" vh
        JOIN "Video" v ON vh."videoId" = v."videoId"
        WHERE vh."userId" = $1
      )
      SELECT * FROM ranked_history
      WHERE rn = 1
      ORDER BY id DESC
      LIMIT 4;
      `,
      userId,
    );

    return { success: true, uniqueLast4WithVideo };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export async function deleteVideo(videoId: string) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  try {
    const video = await prisma.video.findUnique({
      where: { videoId },
    });

    if (!video) {
      return { success: false, error: "Video not found" };
    }

    const isOwner = video.userId === Number(session.user.id);
    const isAdmin = session.user.isAdmin === true;
    const libraryId = process.env.BUNNY_VIDEO_LIBRARY_ID!;

    if (!isOwner && !isAdmin) {
      return { success: false, error: "Unauthorized to delete this video" };
    }

    await prisma.video.delete({
      where: { videoId },
    });
    await deleteVideoEmbeddingsByVideoId(videoId);
    if (video.thumbnailKey) await deleteFile(video.thumbnailKey);
    await deleteVideoBunnyStream(libraryId, videoId);
    return { success: true };
  } catch (error) {
    console.error("Failed to delete video:", error);
    return { success: false, error: "Failed to delete video" };
  }
}
export async function updateVideo(videoId: string, formData: FormData) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  try {
    const video = await prisma.video.findUnique({
      where: { videoId },
    });

    if (!video) {
      return { success: false, error: "Video not found" };
    }

    const isOwner = video.userId === Number(session.user.id);
    const isAdmin = session.user.isAdmin === true;

    if (!isOwner && !isAdmin) {
      return { success: false, error: "Unauthorized to update this video" };
    }

    const title = formData.get("title") as string | null;
    const description = formData.get("description") as string | null;
    const thumbnail = formData.get("thumbnail") as File | null;

    let newThumbnailKey: string | null = video.thumbnailKey;
    let newThumbnailUrl: string | null = video.thumbnail;
    if (thumbnail) {
      const { key, url } = await uploadFile(thumbnail);
      newThumbnailKey = key as string;
      newThumbnailUrl = url as string;

      if (video.thumbnailKey) {
        await deleteFile(video.thumbnailKey);
      }
    }
    if (title && description) {
      const text = `Title: ${title} Description : ${htmlToText(description)}`;
      await updateVideoEmbedding(videoId, text);
    }

    const updatedVideo = await prisma.video.update({
      where: { videoId },
      data: {
        title: title ?? video.title,
        description: description ?? video.description,
        thumbnailKey: newThumbnailKey,
        thumbnail: newThumbnailUrl,
      },
    });

    return { success: true, updatedVideo };
  } catch (error) {
    console.error("Failed to update video:", error);
    return { success: false, error: "Failed to update video" };
  }
}
export const getUsersVideos = async (userId: number) => {
  try {
    const videos = await prisma.video.findMany({
      where: { userId, isUploading: false },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return { success: true, videos };
  } catch (error) {
    return { success: false, error: "Failed to fetch video", videos: [] };
  }
};
