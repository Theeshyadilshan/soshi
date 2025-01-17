"use server";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { pusher } from "@/lib/pusher";
import { formatError } from "@/lib/utils";
import { getServerSession } from "next-auth";

export const sendMessageAction = async (
  content: string,
  receiverId: number
) => {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return { success: false, error: "User not authenticated" };
  }

  const senderId = +session.user.id;

  try {
    let chat = await prisma.chat.findFirst({
      where: {
        AND: [
          {
            users: {
              some: { id: senderId },
            },
          },
          {
            users: {
              some: { id: receiverId },
            },
          },
        ],
      },
      include: {
        users: true,
      },
    });

    if (!chat) {
      chat = await prisma.chat.create({
        data: {
          users: {
            connect: [{ id: senderId }, { id: receiverId }],
          },
        },
        include: {
          users: true,
        },
      });
    }

    const message = await prisma.message.create({
      data: {
        content,
        chatId: chat.id,
        senderId,
      },
    });

    await pusher.trigger(`channel-${receiverId}`, "new-message", {
      chat: {
        id: chat.id,
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
        users: chat.users.map((user) => ({
          id: user.id,
          name: user.name,
          username: user.username,
        })),
      },
      message: {
        id: message.id,
        content: message.content,
        senderId: message.senderId,
        createdAt: message.createdAt,
      },
    });

    return { success: true, message };
  } catch (error) {
    return { success: false, error: formatError(error) };
  }
};

export const createChatIfNotExists = async (receiverId: number) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }

    const senderId = +session.user.id;
    let chat = await prisma.chat.findFirst({
      where: {
        AND: [
          {
            users: {
              some: { id: senderId },
            },
          },
          {
            users: {
              some: { id: receiverId },
            },
          },
        ],
      },
      include: {
        users: true,
      },
    });

    if (chat) {
      return { success: true, chat };
    }

    chat = await prisma.chat.create({
      data: {
        users: {
          connect: [{ id: senderId }, { id: receiverId }],
        },
      },
      include: {
        users: true,
      },
    });

    return { success: true, chat };
  } catch (error) {
    return {
      success: false,
      error: "An error occurred while creating the chat",
    };
  }
};

export const fetchChatsForUser = async () => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return { success: false, error: "User not authenticated" };
    }
    const userId = +session.user.id;

    const chats = await prisma.chat.findMany({
      where: {
        users: {
          some: {
            id: userId,
          },
        },
      },
      include: {
        users: true,
        messages: {
          take: 5,
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    return { success: true, chats };
  } catch (error) {
    return { success: false, error: "An error occurred while fetching chats" };
  }
};

export const fetchChatByIdAction = async (chatId: number, take: number, skip: number) => {
  try {
    const chat = await prisma.chat.findUnique({
      where: {
        id: chatId,
      },
      include: {
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            username: true,
            image: true,
          },
        },
        messages: {
          select: {
            id: true,
            content: true,
            senderId: true,
            sender: {
              select: {
                id: true,
                name: true,
                username: true,
                image: true,
              },
            },
            createdAt: true,
          },
          orderBy: {
            createdAt: "desc",
          },
          take,
          skip,
        },
      },
    });

    if (!chat) {
      return {
        success: false,
        error: "Chat not found",
      };
    }

    return {
      success: true,
      chat,
    };
  } catch (error) {
    console.error("Error fetching chat:", error);
    return {
      success: false,
      error: "Failed to fetch chat data.",
    };
  }
};

