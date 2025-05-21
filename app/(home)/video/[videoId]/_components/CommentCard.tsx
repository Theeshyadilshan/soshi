import CommentLikeIcon from "@/components/CommentLikeIcon";
import ThreeDotsIcon from "@/components/ThreeDotsIcon";
import { MdKeyboardArrowRight } from "react-icons/md";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import usePostComments from "@/hooks/usePostComments";
import { formatDateFromNow, PROFILE_IMG } from "@/lib/utils";
import { motion } from "framer-motion";
import { useSession } from "next-auth/react";
import Image from "next/image";
import ReplySection from "./ReplySection";
import { useState } from "react";
import useVideoComments from "@/hooks/useVideoComments";
import { useAuthDialogStore } from "@/store/useAuthDialogStore";

interface PostCommentLike {
  id: number;
  userId: number;
  commentId: number;
}

interface CommentCardProps {
  image: string | null;
  userName: string;
  comment: string;
  createdAt: Date;
  commentId: number;
  videoId: string;
  commentLikes: PostCommentLike[];
  deleteComment: (commentId: number) => void;
  commentedUserId: number;
}
export default function CommentCard({
  image,
  userName,
  comment,
  commentId,
  createdAt,
  commentLikes,
  videoId,
  deleteComment,
  commentedUserId,
}: CommentCardProps) {
  const arrowVariants = {
    closed: { rotate: 0 },
    open: { rotate: 90 },
  };
  const session = useSession();
  const user = session.data?.user;
  const userId = Number(user?.id);

  const [isReplyOpen, setIsReplyOpen] = useState(false);

  const { toggleCommentLikeMutation } = useVideoComments(videoId);

  const handleToggleLike = (commentId: number) => {
    toggleCommentLikeMutation.mutate({ commentId, videoId });
  };
  const { openDialog } = useAuthDialogStore();
  return (
    <div className="mb-3 bg-white p-4  rounded-lg ">
      <div className="flex justify-between items-start">
        <div className="flex gap-2">
          <Image
            src={image ?? PROFILE_IMG}
            width={50}
            height={50}
            alt="profile"
            className="h-fit"
          />
          <div>
            <h3>{userName}</h3>
            <h5 className="text-sm">{comment}</h5>
          </div>
        </div>
        <div>
          <div className="flex gap-2">
            <CommentLikeIcon
              value={commentLikes.length}
              onClick={() => {
                user ? handleToggleLike(commentId) : openDialog();
              }}
              className={
                commentLikes.some((like) => like.userId === +userId!)
                  ? "bg-cusBlue"
                  : ""
              }
            />
            {(userId === commentedUserId || user?.isAdmin) && (
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <ThreeDotsIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    onClick={() => deleteComment(commentId)}
                    className="text-red-500"
                  >
                    🗑 Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <h5 className="text-[10px] text-slate-600 mt-2 whitespace-nowrap">
            {formatDateFromNow(createdAt)}
          </h5>
        </div>
      </div>
      <div className="ml-14 mt-2">
        <button
          className="text-sm text-primary-blue cursor-pointer flex items-center"
          onClick={() => setIsReplyOpen(!isReplyOpen)}
        >
          <h3>Replies</h3>
          <motion.div
            variants={arrowVariants}
            animate={isReplyOpen ? "open" : "closed"}
            transition={{ duration: 0.3 }}
          >
            <MdKeyboardArrowRight size={15} />
          </motion.div>
        </button>
        <ReplySection isReplyOpen={isReplyOpen} commentId={commentId} />
      </div>
    </div>
  );
}
