import { addshortCommentReply, deleteshortCommentReply, getshortCommentReplies } from "@/actions/short";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

export default function useShortCommentReplies(
  commentId: number,
  take: number = 10
) {
  const queryClient = useQueryClient();

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["shortCommentReplies", commentId],
    queryFn: ({ pageParam = 0 }) => {
      const skip = pageParam * take;
      return getshortCommentReplies(commentId, skip, take);
    },
    getNextPageParam: (lastPage, allPages) => {
      return lastPage?.replies?.length === take ? allPages.length : undefined;
    },
    initialPageParam: 0,
  });

  const createCommentReply = useMutation({
    mutationFn: async (commentReplyData: {
      commentId: number;
      reply: string;
    }) => {
      const response = await addshortCommentReply(
        commentReplyData.commentId,
        commentReplyData.reply
      );
      if (response.success) {
        return response.reply;
      } else {
        throw new Error(response.error || "Failed to create reply");
      }
    },
    onSuccess: (newReply) => {
      queryClient.setQueryData(
        ["shortCommentReplies", commentId],
        (oldData: any) => {
          if (!oldData) return;
          const newData = {
            ...oldData,
            pages: [
              {
                ...oldData.pages[0],
                replies: [newReply, ...oldData.pages[0].replies],
              },
              ...oldData.pages.slice(1),
            ],
          };

          return newData;
        }
      );
    },
  });

  const deleteReply = useMutation({
    mutationFn: async (replyId: number) => {
      const response = await deleteshortCommentReply(replyId);
      if (response.success) {
        return replyId;
      } else {
        throw new Error(response.error || "Failed to delete reply");
      }
    },
    onSuccess: (deletedReplyId) => {
      queryClient.setQueryData(
        ["shortCommentReplies", commentId],
        (oldData: any) => {
          if (!oldData) return;
          const newData = {
            ...oldData,
            pages: oldData.pages.map((page: any) => ({
              ...page,
              replies: page.replies.filter(
                (reply: any) => reply.id !== deletedReplyId
              ),
            })),
          };
          return newData;
        }
      );
    },
  });

  const handleDeleteReply = (replyId: number) => {
    deleteReply.mutate(replyId);
  };

  return {
    data,
    isLoading,
    error,
    fetchNextPage,
    handleDeleteReply,
    hasNextPage,
    isFetchingNextPage,
    createCommentReply,
  };
}
