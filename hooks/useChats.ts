'use client'
import { fetchChatByIdAction, fetchChatsForUser } from "@/actions/chat";
import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";

export const useChats = () => {
  const queryClient = useQueryClient();

  const getChats = () => {
    return useQuery({
      queryKey: ["chats"],
      queryFn: async () => {
        const result = await fetchChatsForUser();
        if (!result.success) {
          throw new Error(result.error || "Failed to fetch chats");
        }
        return result.chats;
      },
      retry: 2,
      refetchOnWindowFocus: false,
    });
  };

  const getChatDataById = (chatId: number, pageSize: number = 10) => {
    return useInfiniteQuery({
      queryKey: ["chat", chatId],
      queryFn: async ({ pageParam = 0 }) => {
        const result = await fetchChatByIdAction(chatId, pageSize, pageParam);
        if (!result.success) {
          throw new Error(result.error || "Failed to fetch chat");
        }
        return result.chat;
      },
      getNextPageParam: (lastPage, allPages) => {
        const lastMessagesCount = lastPage!.messages.length;
        if (lastMessagesCount < pageSize) {
          return undefined;
        }
        return allPages.length * pageSize;
      },
      initialPageParam: 0,
      enabled: !!chatId,
      retry: 2,
      refetchOnWindowFocus: false,
    });
  };

  const addMessage = (chatId: number, content: string, senderId: number) => {
    const newMessage = {
      id: Date.now(),
      content,
      senderId,
      createdAt: new Date(),
    };

    queryClient.setQueryData(["chat", chatId], (oldData: any) => {
      if (!oldData) return;
    
      const updatedPages = oldData.pages.map((page: any, index: number) => {
        if (index === 0) {
          const messageExists = page.messages.some(
            (message: any) => message.id === newMessage.id
          );
    
          if (!messageExists) {
            return {
              ...page,
              messages: [newMessage, ...page.messages],
            };
          }
        }
        return page;
      });
    
      return {
        ...oldData,
        pages: updatedPages,
      };
    });
    

    queryClient.setQueryData(["chats"], (oldChats: any[]) => {
      if (!oldChats) return;

      const updatedChats = oldChats.map((chat) => {
        if (chat.id === chatId) {
          return {
            ...chat,
            messages: [newMessage, ...chat.messages],
          };
        }
        return chat;
      });

      const chatIndex = updatedChats.findIndex((chat) => chat.id === chatId);
      if (chatIndex !== -1) {
        const [targetChat] = updatedChats.splice(chatIndex, 1);
        updatedChats.unshift(targetChat);
      }

      return updatedChats;
    });
  };

  return {
    addMessage,
    getChats,
    getChatDataById,
  };
};
