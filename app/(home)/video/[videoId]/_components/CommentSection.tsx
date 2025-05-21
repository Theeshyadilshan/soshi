"use client";
import { AnimatePresence, motion } from "framer-motion";
import { IoMdSend } from "react-icons/io";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import CommentCard from "./CommentCard";
import { commentSchema } from "@/schema/createCommentSchema";
import { AnimatedError } from "@/components/AnimatedError";
import usePostComments from "@/hooks/usePostComments";
import { useEffect } from "react";
import LoadingSpinner from "@/components/LoadingSpinner";
import useVideoComments from "@/hooks/useVideoComments";
import { useSession } from "next-auth/react";

type CommentFormData = {
  comment: string;
};

const CommentsSection = ({
  isCommentOpen,
  videoId,
}: {
  isCommentOpen: boolean;
  videoId: string;
}) => {
  const {
    createComment,
    data,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    handleDeleteComment,
  } = useVideoComments(videoId);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CommentFormData>({
    resolver: zodResolver(commentSchema),
  });

  const onSubmit = (data: CommentFormData) => {
    createComment.mutate({ videoId, comment: data.comment });
  };
  useEffect(() => {
    if (!createComment.isError && createComment.isSuccess) {
      reset();
    }
  }, [createComment.isError, createComment.isSuccess, reset]);
  const session = useSession();
  const user = session.data?.user;

  return (
    <AnimatePresence mode="wait">
      {isCommentOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <div className="mt-3 bg-[#3B5D8F2B]  rounded-lg py-3 mx-2">
            <div className="px-3">
              <h4 className="text-slate-700 text-sm">Comments</h4>
              <div className="h-[1px] bg-slate-600 mb-3 mt-1"></div>
              {user && (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="border-[1px] border-[#00000099] rounded-md pl-3 pr-5 flex items-center bg-white"
                >
                  <input
                    {...register("comment")}
                    type="text"
                    className="border-none outline-none py-3 w-full placeholder:text-black text-sm placeholder:text-sm"
                    placeholder="Type A Comment"
                  />
                  <button type="submit" disabled={createComment.isPending}>
                    <IoMdSend size={20} />
                  </button>
                </form>
              )}

              <AnimatedError isVisible={!!errors.comment}>
                {errors.comment?.message}
              </AnimatedError>
            </div>
            <div className="mt-3 max-xl:max-h-96 overflow-y-auto px-3">
              {isLoading ? (
                <LoadingSpinner />
              ) : (
                data?.pages.flatMap((page) =>
                  page.comments?.map((comment) => (
                    <CommentCard
                      commentedUserId={comment.userId}
                      key={comment.id}
                      image={comment.user.image}
                      userName={comment.user.name}
                      comment={comment.comment}
                      createdAt={comment.createdAt}
                      commentLikes={comment.likes}
                      videoId={comment.videoId}
                      commentId={comment.id}
                      deleteComment={handleDeleteComment}
                    />
                  ))
                )
              )}
            </div>

            {error && <AnimatedError isVisible>{error.message}</AnimatedError>}

            {hasNextPage && (
              <div className="mt-3 text-center">
                <button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="px-4 py-2 text-sm bg-primary-blue text-white rounded-md hover:bg-primary-hover-blue disabled:bg-gray-400"
                >
                  {isFetchingNextPage ? "Loading more..." : "Load More"}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommentsSection;
