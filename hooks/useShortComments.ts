
import { useSession } from "next-auth/react";
import {
  useQueryClient,
  useInfiniteQuery,
  useMutation,
} from "@tanstack/react-query";
import { createshortComment, deleteshortComment, getshortComments, toggleshortCommentLike } from "@/actions/short";

export default function useshortComments(videoId: string) {
  const queryClient = useQueryClient();
  const session = useSession();
  const userId = Number(session.data?.user.id);

  const {
    data,
    isLoading,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["shortComments", videoId],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getshortComments(videoId, pageParam * 10, 10);
      if (response.success) {
        return {
          comments: response.comments,
          totalComments: response.totalComments,
        };
      }
      throw new Error(response.error);
    },
    getNextPageParam: (lastPage, allPages) => {
      const loadedComments = allPages.flatMap((page) => page.comments).length;
      return loadedComments < lastPage.totalComments!
        ? allPages.length
        : undefined;
    },
    initialPageParam: 0,
    enabled: !!videoId,
  });

  const createComment = useMutation({
    mutationFn: async (commentData: { videoId: string; comment: string }) => {
      const response = await createshortComment(
        commentData.videoId,
        commentData.comment
      );
      if (response.success) {
        return response.shortComment;
      } else {
        throw new Error(response.error || "Failed to create comment");
      }
    },
    onSuccess: (newComment) => {
      queryClient.setQueryData(["shortComments", videoId], (oldData: any) => {
        if (!oldData) return;
        const newData = {
          ...oldData,
          pages: [
            {
              ...oldData.pages[0],
              comments: [newComment, ...oldData.pages[0].comments],
            },
            ...oldData.pages.slice(1),
          ],
        };
        return newData;
      });
    },
  });

  const toggleCommentLikeMutation = useMutation({
    mutationFn: async ({
      commentId,
    }: {
      commentId: number;
      videoId: string;
    }) => {
      const response = await toggleshortCommentLike(commentId);
      if (response.success) {
        return { commentId, message: response.message };
      } else {
        throw new Error(response.error || "Failed to toggle like");
      }
    },
    onMutate: async ({ commentId, videoId }) => {
      await queryClient.cancelQueries({ queryKey: ["shortComments", videoId] });

      const previousData = queryClient.getQueryData([
        "shortComments",
        videoId,
      ]);

      queryClient.setQueryData(["shortComments", videoId], (oldData: any) => {
        if (!oldData) return oldData;
        const newData = {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            comments: page.comments.map((comment: any) => {
              if (comment.id === commentId) {
                const isAlreadyLiked = comment.likes.some(
                  (like: any) => like.userId === userId
                );
                return {
                  ...comment,
                  likes: isAlreadyLiked
                    ? comment.likes.filter(
                        (like: any) => like.userId !== userId
                      )
                    : [
                        ...comment.likes,
                        {
                          id: Date.now(),
                          commentId,
                          userId,
                        },
                      ],
                };
              }
              return comment;
            }),
          })),
        };
        return newData;
      });

      return { previousData };
    },
    onError: (error, { videoId }, context) => {
      queryClient.setQueryData(
        ["shortComments", videoId],
        context?.previousData
      );
      console.error("Error toggling like:", error);
    },
  });

  const deleteComment = useMutation({
    mutationFn: async (commentId: number) => {
      const response = await deleteshortComment(commentId);
      if (response.success) {
        return commentId;
      } else {
        throw new Error(response.error || "Failed to delete comment");
      }
    },
    onSuccess: async (commentId) => {
      const previousData = queryClient.getQueryData(["shortComments", videoId]);

      queryClient.setQueryData(["shortComments", videoId], (oldData: any) => {
        if (!oldData) return oldData;
        const newData = {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            comments: page.comments.filter(
              (comment: any) => comment.id !== commentId
            ),
          })),
        };
        return newData;
      });

      return { previousData };
    },
  });

  const handleDeleteComment = (commentId: number) => {
    deleteComment.mutate(commentId);
  };

  return {
    data,
    isLoading,
    error,
    createComment,
    toggleCommentLikeMutation,
    hasNextPage,
    isFetchingNextPage,
    handleDeleteComment,
    fetchNextPage,
  };
}
