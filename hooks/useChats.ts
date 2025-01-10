import { fetchChatByIdAction, fetchChatsForUser } from "@/actions/chat";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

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
  const getChatDataById = (chatId: number) => {
    return useQuery({
      queryKey: ["chat", chatId],
      queryFn: async () => {
        const result = await fetchChatByIdAction(chatId);
        if (!result.success) {
          throw new Error(result.error || "Failed to fetch chat");
        }
        return result.chat;
      },
      enabled: !!chatId, 
      retry: 2,
      refetchOnWindowFocus: false,
    });
  };

  return {
    getChats,
    getChatDataById
  };
};
