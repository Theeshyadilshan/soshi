import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import {
  addCommentReply,
  deleteCommentReply,
  getCommentReplies,
} from "@/actions/posts";

export default function usePostCommentReplies(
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
    queryKey: ["commentReplies", commentId],
    queryFn: ({ pageParam = 0 }) => {
      const skip = pageParam * take;
      return getCommentReplies(commentId, skip, take);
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
      const response = await addCommentReply(
        commentReplyData.commentId,
        commentReplyData.reply
      );
      if (response.success) {
        return response.reply;
      } else {
        throw new Error(response.error || "Failed to create Reply");
      }
    },
    onSuccess: (newReply) => {
      queryClient.setQueryData(
        ["commentReplies", commentId],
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
      // queryClient.invalidateQueries({
      //   queryKey: ["postComments", postId],
      //   refetchType:'active'
      // });
    },
  });

  const deleteReply = useMutation({
    mutationFn: async (replyId: number) => {
      const response = await deleteCommentReply(replyId);
      if (response.success) {
        return replyId;
      } else {
        throw new Error(response.error || "Failed to delete Reply");
      }
    },
    onSuccess: (deletedReplyId) => {
      queryClient.setQueryData(
        ["commentReplies", commentId],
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
