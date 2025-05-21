import { replySchema } from "@/schema/createReplySchema";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { IoMdSend } from "react-icons/io";
import { AnimatePresence, motion } from "framer-motion";
import { addCommentReply } from "@/actions/posts";
import usePostCommentReplies from "@/hooks/usePostCommentReplies";
import LoadingSpinner from "@/components/LoadingSpinner";
import ReplyCard from "./ReplyCard";
import { AnimatedError } from "@/components/AnimatedError";
import useVideoCommentReplies from "@/hooks/useVideoCommentReplies";
import { useSession } from "next-auth/react";

type ReplyFormData = {
  reply: string;
};

export default function ReplySection({
  isReplyOpen,
  commentId,
}: {
  isReplyOpen: boolean;
  commentId: number;
}) {
  const {
    data,
    isLoading,
    error,
    hasNextPage,
    fetchNextPage,
    createCommentReply,
    isFetchingNextPage,
    handleDeleteReply,
  } = useVideoCommentReplies(commentId);
  const session = useSession();
  const user = session.data?.user;

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ReplyFormData>({
    resolver: zodResolver(replySchema),
  });

  const onSubmit = async (data: ReplyFormData) => {
    const response = await createCommentReply.mutate({
      commentId,
      reply: data.reply,
    });
  };
  useEffect(() => {
    if (!createCommentReply.isError && createCommentReply.isSuccess) {
      reset();
    }
  }, [createCommentReply.isError, createCommentReply.isSuccess, reset]);

  const replyVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  return (
    <AnimatePresence>
      {isReplyOpen && (
        <motion.div
          className="reply-section"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={replyVariants}
          transition={{ duration: 0.3 }}
        >
          <div className="h-[1px] bg-slate-600 mb-3 mt-1"></div>
          {user && (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="border-[1px] border-[#00000099] rounded-md pl-3 pr-5 flex items-center bg-white"
            >
              <input
                {...register("reply")}
                type="text"
                className="border-none outline-none py-3 w-full placeholder:text-black text-sm placeholder:text-sm"
                placeholder="Type A Reply"
              />
              <button type="submit">
                <IoMdSend size={20} />
              </button>
            </form>
          )}
          <AnimatedError isVisible={!!errors.reply}>
            {errors.reply?.message}
          </AnimatedError>
          {isLoading ? (
            <LoadingSpinner />
          ) : (
            <div>
              {data?.pages.flatMap((page) =>
                page.replies?.map((reply) => (
                  <ReplyCard
                    key={reply.id}
                    userName={reply.user.name}
                    image={reply.user.image}
                    reply={reply.reply}
                    replyId={reply.id}
                    createdAt={reply.createdAt}
                    deleteReply={handleDeleteReply}
                    repliedUserId={reply.userId}
                  />
                ))
              )}
            </div>
          )}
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
        </motion.div>
      )}
    </AnimatePresence>
  );
}
