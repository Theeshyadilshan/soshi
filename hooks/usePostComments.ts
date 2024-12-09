import {
  createPostComment,
  deleteCommentReply,
  deletePostComment,
  getPostComments,
  togglePostCommentLike,
} from "@/actions/posts";
import { PostComment } from "@/types/postTypes";
import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";
import { useSession } from "next-auth/react";

export default function usePostComments(postId: number) {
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
    queryKey: ["postComments", postId],
    queryFn: async ({ pageParam = 0 }) => {
      const response = await getPostComments(postId, pageParam * 10, 10);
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
    enabled: !!postId,
  });

  const createComment = useMutation({
    mutationFn: async (commentData: { postId: number; comment: string }) => {
      const response = await createPostComment(
        commentData.postId,
        commentData.comment
      );
      if (response.success) {
        return response.postComment;
      } else {
        throw new Error(response.error || "Failed to create comment");
      }
    },
    onSuccess: (newComment) => {
      queryClient.setQueryData(["postComments", postId], (oldData: any) => {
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
      // queryClient.invalidateQueries({
      //   queryKey: ["postComments", postId],
      //   refetchType:'active'
      // });
    },
  });

  const toggleCommentLikeMutation = useMutation({
    mutationFn: async ({
      commentId,
    }: {
      commentId: number;
      postId: number;
    }) => {
      const response = await togglePostCommentLike(commentId);

      if (response.success) {
        return { commentId, message: response.message };
      } else {
        throw new Error(response.error || "Failed to toggle like");
      }
    },
    onMutate: async ({ commentId, postId }) => {
      await queryClient.cancelQueries({ queryKey: ["postComments", postId] });

      const previousData = queryClient.getQueryData(["postComments", postId]);

      queryClient.setQueryData(["postComments", postId], (oldData: any) => {
        if (!oldData) return oldData;
        const newData = {
          ...oldData,
          pages: oldData.pages.map((page: any) => ({
            ...page,
            comments: page.comments.map((comment: any) => {
              if (comment.id === commentId) {
                const isAlreadyLiked = comment.PostCommentLike.some(
                  (like: any) => like.userId === userId
                );

                return {
                  ...comment,
                  PostCommentLike: isAlreadyLiked
                    ? comment.PostCommentLike.filter(
                        (like: any) => like.userId !== userId
                      )
                    : [
                        ...comment.PostCommentLike,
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
    onError: (error, { postId }, context) => {
      queryClient.setQueryData(["postComments", postId], context?.previousData);
      console.error("Error toggling like:", error);
    },
  });

  const deleteComment = useMutation({
    mutationFn: async (commentId: number) => {
      const response = await deletePostComment(commentId);
      if (response.success) {
        return commentId;
      } else {
        console.log(response.error);
        
        throw new Error(response.error || "Failed to delete comment");
      }
    },
    onSuccess: async (commentId) => {
      const previousData = queryClient.getQueryData(["postComments", postId]);

      queryClient.setQueryData(["postComments", postId], (oldData: any) => {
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
