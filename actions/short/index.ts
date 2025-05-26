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
  deleteShortEmbeddingsByVideoId,
  generateAndStoreShortEmbedding,
  searchSimilarShortsHomepage,
  updateShortEmbedding,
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
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error deleting video:", error);
    throw error;
  }
};
const createvideoId = async (libraryId: string, fileName: string) => {
  try {
    const createResponse = await axios.post<BunnyCreateResponse>(
      `https://video.bunnycdn.com/library/${libraryId}/videos`,
      { title: fileName || "Untitled short" },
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
    console.error("Error creating short ID:", error);
    throw error;
  }
};

export async function uploadBunnyshort(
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

    // await setTimeout(15000);

    await prisma.short.update({
      where: { videoId },
      data: { isUploading: false },
    });

    // const socket = await connectSocketWithSession();

    // socket.emit("short-process", {
    //   success: true,
    //   videoId,
    //   channel: userId,
    // });

    return { success: true, message: "short uploaded successfully" };
  } catch (error: any) {
    throw error;
  }
}

export async function uploadshort(formData: FormData) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }
  const description = formData.get("description") as string | null;
  const thumbnail = formData.get("thumbnail") as File | null;

  if (!description) {
    return { success: false, error: "Description are required" };
  }
  try {
    const libraryId = process.env.BUNNY_VIDEO_LIBRARY_ID!;
    const videoId = await createvideoId(
      libraryId,
      htmlToText(description).slice(0, 10)
    );
    const thumbnailUrl = await uploadFile(thumbnail!);
    const text = `Description : ${htmlToText(description)}`;

    const short = await prisma.short.create({
      data: {
        videoId: videoId,
        thumbnail: thumbnailUrl.url!,
        thumbnailKey: thumbnailUrl.key,
        description,
        user: {
          connect: { id: Number(session?.user.id) },
        },
      },
    });
    await generateAndStoreShortEmbedding(videoId, text);
    await uploadBunnyshort(formData, libraryId, videoId, Number(session?.user.id));

    return { success: true, message: "short uploaded successfully", short };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
}
export async function getProcessingshort() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  try {
    const shorts = await prisma.short.findMany({
      where: {
        userId: Number(session.user.id),
      },
    });

    const processingshort = shorts.find((short) => short.isUploading);

    if (processingshort) {
      return { success: true, short: processingshort };
    } else {
      return { success: true, short: null };
    }
  } catch (error) {
    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch processing short",
    };
  }
}

export async function getshorts(page: number = 1, limit: number = 20) {
  const session = await getServerSession(authOptions);
  const skip = (page - 1) * limit;

  try {
    // Get total short count for pagination metadata
    const totalshorts = await prisma.short.count();

    // If user is not logged in
    if (!session?.user) {
      const shorts = await prisma.short.findMany({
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
          likes: true,
          disLikes: true,
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      });
      const totalPages = Math.ceil(totalshorts / limit);

      return {
        success: true,
        shorts,
        totalItems: totalshorts,
        totalPages,
        currentPage: page,
      };
    }

    // Logged-in user
    const historyRes = await retrieveUnique();
    if (
      !historyRes.success ||
      !Array.isArray(historyRes.uniqueLast4Withshort) ||
      historyRes.uniqueLast4Withshort.length === 0
    ) {
      const shorts = await prisma.short.findMany({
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
          likes: true,
          disLikes: true,
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      });
      const totalPages = Math.ceil(totalshorts / limit);

      return {
        success: true,
        shorts,
        totalItems: totalshorts,
        totalPages,
        currentPage: page,
      };
    }

    const fullText = historyRes.uniqueLast4Withshort
      .map((short) => `Description: ${htmlToText(short.description)} \n`)
      .join("");

    const similarshorts = await searchSimilarShortsHomepage(
      fullText,
      limit,
      page
    );
    const similarIds = similarshorts.results.map((v) => v.videoid);

    const shorts = await prisma.short.findMany({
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
        likes: true,
        disLikes: true,
      },
    });

    const shortMap = new Map(shorts.map((short) => [short.videoId, short]));
    const orderedshorts = similarIds
      .map((id) => shortMap.get(id))
      .filter((short) => short !== undefined);

    return {
      success: true,
      shorts: orderedshorts,
      totalItems: similarshorts.totalItems,
      totalPages: similarshorts.totalPages,
      currentPage: similarshorts.currentPage,
    };
  } catch (error) {
    console.error("Failed to fetch shorts:", error);
    return { success: false, error: "Failed to fetch shorts" };
  }
}

export async function getshortById(videoId: string) {
  try {
    const short = await prisma.short.findFirstOrThrow({
      where: { videoId },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
        likes: true,
        disLikes: true,
      },
    });

    return { success: true, short };
  } catch (error) {
    return { success: false, error: "Failed to fetch shorts" };
  }
}
export async function addAViewshortById(videoId: string) {
  try {
    const short = await prisma.short.update({
      where: { videoId },
      data: {
        views: { increment: 1 },
      },
    });

    return { success: true, short };
  } catch (error) {
    console.error("Failed to increment short views:", error);
    return { success: false, error: "Failed to increment short views" };
  }
}
export async function getLikesAndDislikesshortById(videoId: string) {
  try {
    const likes = await prisma.shortLike.findMany({ where: { videoId } });
    const disLikes = await prisma.shortDisLike.findMany({ where: { videoId } });
    return { success: true, data: { likes, disLikes } };
  } catch (error) {
    return { success: false, error: "Failed to get likes and dislikes" };
  }
}

export const toggleshortLike = async (videoId: string) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;

    const existingLike = await prisma.shortLike.findUnique({
      where: {
        videoId_userId: { videoId, userId },
      },
    });

    if (existingLike) {
      await prisma.shortLike.delete({
        where: {
          id: existingLike.id,
        },
      });
    } else {
      await prisma.shortDisLike.deleteMany({
        where: {
          videoId,
          userId,
        },
      });

      await prisma.shortLike.create({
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
export const toggleshortDisLike = async (videoId: string) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;

    const existingDisLike = await prisma.shortDisLike.findUnique({
      where: {
        videoId_userId: { videoId, userId },
      },
    });

    if (existingDisLike) {
      await prisma.shortDisLike.delete({
        where: {
          id: existingDisLike.id,
        },
      });
    } else {
      await prisma.shortLike.deleteMany({
        where: {
          videoId,
          userId,
        },
      });

      await prisma.shortDisLike.create({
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
export const createshortComment = async (videoId: string, comment: string) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;

    const shortComment = await prisma.shortComment.create({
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

    return { success: true, shortComment };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const getshortComments = async (
  videoId: string,
  skip = 0,
  take = 10
) => {
  try {
    const comments = await prisma.shortComment.findMany({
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

    const totalComments = await prisma.shortComment.count({
      where: { videoId },
    });

    return { success: true, comments, totalComments };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const toggleshortCommentLike = async (commentId: number) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const userId = +session.user.id;

    const existingLike = await prisma.shortCommentLike.findFirst({
      where: {
        userId,
        commentId,
      },
    });

    if (existingLike) {
      await prisma.shortCommentLike.delete({
        where: { id: existingLike.id },
      });

      return { success: true, message: "Like removed." };
    } else {
      await prisma.shortCommentLike.create({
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
export const deleteshortComment = async (commentId: number) => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;
  const isAdmin = session.user.isAdmin;

  try {
    const comment = await prisma.shortComment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      return { success: false, error: "Comment not found" };
    }

    if (comment.userId !== userId && !isAdmin) {
      return { success: false, error: "Not authorized to delete this comment" };
    }

    const deletedComment = await prisma.shortComment.delete({
      where: {
        id: commentId,
      },
    });

    return { success: true, deletedComment };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const addshortCommentReply = async (
  commentId: number,
  reply: string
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

    const newReply = await prisma.shortCommentReply.create({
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

export const getshortCommentReplies = async (
  commentId: number,
  skip: number,
  take: number
) => {
  try {
    const replies = await prisma.shortCommentReply.findMany({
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

export const deleteshortCommentReply = async (replyId: number) => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;
  const isAdmin = session.user.isAdmin;

  try {
    const reply = await prisma.shortCommentReply.findUnique({
      where: { id: replyId },
    });

    if (!reply) {
      return { success: false, error: "Reply not found" };
    }

    if (reply.userId !== userId && !isAdmin) {
      return { success: false, error: "Not authorized to delete this reply" };
    }

    const deletedReply = await prisma.shortCommentReply.delete({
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

export async function createshortHistory(videoId: string) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const userId = +session.user.id;
  try {
    const history = await prisma.shortHistory.create({
      data: {
        userId,
        videoId,
      },
    });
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
    const uniqueLast4Withshort: any[] = await prisma.$queryRawUnsafe(
      `
      WITH ranked_history AS (
        SELECT 
          vh.*, 
          v."description", 
          v."videoId" AS "shortvideoId", 
          v."thumbnail", 
          v."views", 
          v."createdAt",
          ROW_NUMBER() OVER (PARTITION BY vh."videoId" ORDER BY vh.id DESC) AS rn
        FROM "shortHistory" vh
        JOIN "short" v ON vh."videoId" = v."videoId"
        WHERE vh."userId" = $1
      )
      SELECT * FROM ranked_history
      WHERE rn = 1
      ORDER BY id DESC
      LIMIT 4;
      `,
      userId
    );

    return { success: true, uniqueLast4Withshort };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export async function deleteshort(videoId: string) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  try {
    const short = await prisma.short.findUnique({
      where: { videoId },
    });

    if (!short) {
      return { success: false, error: "short not found" };
    }

    const isOwner = short.userId === Number(session.user.id);
    const isAdmin = session.user.isAdmin === true;
    const libraryId = process.env.BUNNY_VIDEO_LIBRARY_ID!;

    if (!isOwner && !isAdmin) {
      return { success: false, error: "Unauthorized to delete this short" };
    }

    await prisma.short.delete({
      where: { videoId },
    });
    await deleteShortEmbeddingsByVideoId(videoId);
    if (short.thumbnailKey) await deleteFile(short.thumbnailKey);
    await deleteVideoBunnyStream(libraryId, videoId);

    return { success: true };
  } catch (error) {
    console.error("Failed to delete short:", error);
    return { success: false, error: "Failed to delete short" };
  }
}
export async function updateshort(videoId: string, formData: FormData) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  try {
    const short = await prisma.short.findUnique({
      where: { videoId },
    });

    if (!short) {
      return { success: false, error: "short not found" };
    }

    const isOwner = short.userId === Number(session.user.id);
    const isAdmin = session.user.isAdmin === true;

    if (!isOwner && !isAdmin) {
      return { success: false, error: "Unauthorized to update this short" };
    }

    const description = formData.get("description") as string | null;

    if (description) {
      const text = `Description : ${htmlToText(description)}`;
      await updateShortEmbedding(videoId, text);
    }

    const updatedshort = await prisma.short.update({
      where: { videoId },
      data: {
        description: description ?? short.description,
      },
    });

    return { success: true, updatedshort };
  } catch (error) {
    console.error("Failed to update short:", error);
    return { success: false, error: "Failed to update short" };
  }
}
export const getUsersShorts = async (userId: number) => {
  try {
    const shorts = await prisma.short.findMany({
      where: { userId, isUploading: false },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
        likes: true,
        disLikes: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return { success: true, shorts };
  } catch (error) {
    return { success: false, error: "Failed to fetch video", shorts: [] };
  }
};
