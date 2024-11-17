import { AnimatePresence, motion } from "framer-motion";
import { IoMdSend } from "react-icons/io";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import CommentCard from "./CommentCard";
import { createPostComment, getPostComments } from "@/actions/posts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Prisma } from "@prisma/client";
import { commentSchema } from "@/schema/createCommentSchema";
import { AnimatedError } from "@/components/AnimatedError";

type Post = Prisma.PostCommentGetPayload<{
  include: {
    user: {
      select: {
        id: true;
        name: true;
        username: true;
        image: true;
      };
    };
  };
}>;
type CommentFormData = {
  comment: string;
};

const CommentsSection = ({
  isCommentOpen,
  postId,
}: {
  isCommentOpen: boolean;
  postId: number;
}) => {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ["postComments", postId],
    queryFn: async () => {
      const response = await getPostComments(postId);
      if (response.success) {
        return response.comments;
      }
      throw new Error(response.error);
    },
    enabled: !!postId,
    staleTime: 300000,
    refetchOnWindowFocus: false,
  });

  const mutation = useMutation({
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
      queryClient.setQueryData(
        ["postComments", postId],
        (oldComments: Post[]) => {
          return [newComment, ...(oldComments || [])];
        }
      );
      reset();
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<CommentFormData>({
    resolver: zodResolver(commentSchema),
  });

  const onSubmit = (data: CommentFormData) => {
    mutation.mutate({ postId, comment: data.comment });
  };

  return (
    <AnimatePresence mode="wait">
      {isCommentOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <div className="mt-3 bg-[#3B5D8F2B] md:p-4 p-3 rounded-lg">
            <h4 className="text-slate-700 text-sm">Comments</h4>
            <div className="h-[1px] bg-slate-600 mb-3 mt-1"></div>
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
              <button type="submit" disabled={mutation.isPending}>
                <IoMdSend size={20} />
              </button>
            </form>

            <AnimatedError isVisible={!!errors.comment}>
              {errors.comment?.message}
            </AnimatedError>
            <AnimatedError isVisible={!!errors.comment}>
              {errors.comment?.message}
            </AnimatedError>

            <div className="mt-3">
              {isLoading ? (
                <div>
                  <p>Loading comments...</p>
                </div>
              ) : (
                data?.map((comment) => (
                  <CommentCard
                    key={comment.id}
                    image={comment.user.image}
                    userName={comment.user.name}
                    comment={comment.comment}
                    createdAt={comment.createdAt}
                  />
                ))
              )}
            </div>
            <AnimatedError isVisible={!!error}>{error?.message}</AnimatedError>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommentsSection;
