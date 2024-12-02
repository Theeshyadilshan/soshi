import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { addCommentReply, getCommentReplies } from "@/actions/posts";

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
    mutationFn: async (commentReplyData: { commentId: number; reply: string }) => {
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
      queryClient.setQueryData(["commentReplies", commentId], (oldData: any) => {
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
      });
      // queryClient.invalidateQueries({
      //   queryKey: ["postComments", postId],
      //   refetchType:'active'
      // });
    },
  });

  return {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    createCommentReply
  };
}
