import CommentIcon from "@/components/CommentIcon";
import DisLikeIcon from "@/components/DisLikeIcon";
import { IoMdSend } from "react-icons/io";
import LikeIcon from "@/components/LikeIcon";
import ThreeDotsIcon from "@/components/ThreeDotsIcon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePostStore } from "@/store/usePostStore";
import { Prisma } from "@prisma/client";
import { useSession } from "next-auth/react";
import Image from "next/image";
import React, { useEffect, useId, useState } from "react";
import CommentsSection from "./CommentSection";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { AnimatedError } from "@/components/AnimatedError";
import { PROFILE_IMG } from "@/lib/utils";
interface PostCardProps {
  postId: number;
  name: string;
  username: string;
  description: string;
  image: string | null;
  profileImage: string | null;
  likes: Prisma.PostLikeGetPayload<{}>[];
  disLikes: Prisma.PostDisLikeGetPayload<{}>[];
  isBlocked: boolean;
}
export default function PostCard({
  postId,
  profileImage,
  username,
  name,
  description,
  image,
  likes,
  disLikes,
  isBlocked,
}: PostCardProps) {
  const {
    toggleLike,
    toggleDisLike,
    updatePostDescription,
    toggleBlockPost,
    deletePost,
  } = usePostStore();
  const [tempDesc, setTempDesc] = useState(description);
  const [isEditing, setIsEditing] = useState(false);
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const session = useSession();
  const userId = Number(session.data?.user.id);
  const handleLike = () => {
    if (userId) toggleLike(postId, userId);
  };
  const handleDisLike = () => {
    if (userId) toggleDisLike(postId, userId);
  };
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<{ tempDesc: string }>({
    defaultValues: {
      tempDesc: description,
    },
  });

  useEffect(() => {
    if (isEditing) {
      setValue("tempDesc", description);
    }
  }, [description, isEditing, setValue]);

  const onSubmit = (data: { tempDesc: string }) => {
    updatePostDescription(postId, data.tempDesc);
    setIsEditing(false);
  };

  return (
    <div
      className="md:p-4 rounded-lg mb-5"
      style={{ boxShadow: "0px 2px 50px 0px #A9DEF93D" }}
    >
      <div className="flex flex-col  items-start max-md:px-2 max-md:pt-2">
        <div className="flex gap-5 w-full">
          <Image
            src={profileImage || PROFILE_IMG}
            alt="profile"
            width={50}
            height={45}
          />
          <div>
            <h2>{name}</h2>
            <h4 className="text-sm text-slate-400 ">@{username}</h4>
          </div>
          <div className="ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger>
                <ThreeDotsIcon />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem
                  className="text-red-500"
                  onClick={() => toggleBlockPost(postId)}
                >
                  {isBlocked ? "⊝ Unblock" : "⊘ Block"}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setIsEditing(true)}>
                  ✎ Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-red-500"
                  onClick={() => deletePost(postId)}
                >
                  🗑 Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        <div className="md:ml-16">
          {isEditing ? (
            <form onSubmit={handleSubmit(onSubmit)}>
              <Textarea
                id="tempDesc"
                {...register("tempDesc", {
                  required: "Description is required",
                })}
                placeholder="Enter description..."
                rows={4}
              />
              <AnimatedError isVisible={!!errors.tempDesc}>
                {errors.tempDesc?.message}
              </AnimatedError>
              <div className="my-2 flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditing(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Submit</Button>
              </div>
            </form>
          ) : (
            <h3 className="text-[15px] my-3">{description}</h3>
          )}
          {image && (
            <Image
              src={image}
              alt="post-img"
              className="mx-auto object-scale-down max-h-[600px]"
              width={800}
              height={450}
            />
          )}
        </div>
      </div>
      <div className="flex justify-end mt-4 gap-2 max-md:px-2">
        <LikeIcon
          value={likes.length}
          onClick={handleLike}
          className={
            likes.some((like) => like.userId === +userId!) ? "bg-cusBlue" : ""
          }
        />
        <DisLikeIcon
          value={disLikes.length}
          onClick={handleDisLike}
          className={
            disLikes.some((disLike) => disLike.userId === +userId!)
              ? "bg-cusBlue"
              : ""
          }
        />

        <CommentIcon onClick={() => setIsCommentOpen((prev) => !prev)} />
      </div>
      <CommentsSection isCommentOpen={isCommentOpen} postId={postId} />
    </div>
  );
}
