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
import { useQuery } from "@tanstack/react-query";
import {
  toggleLike as toggleLikeAction,
  toggleDisLike as toggleDisLikeActiob,
  updatePostDescriptionAction,
} from "@/actions/posts";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthDialogStore } from "@/store/useAuthDialogStore";

interface PostCardProps {
  postId: number;
  name: string;
  ownerId: number;
  username: string;
  description: string;
  image: string | null;
  profileImage: string | null;
  likes: Prisma.PostLikeGetPayload<{}>[];
  disLikes: Prisma.PostDisLikeGetPayload<{}>[];
  isBlocked: boolean;
  isSearched?: boolean;
  threeVertVisible?: boolean;
}

export default function PostCard({
  postId,
  profileImage,
  username,
  ownerId,
  name,
  description,
  image,
  likes: initialLikes,
  disLikes: initialDisLikes,
  isBlocked,
  isSearched = false,
  threeVertVisible = false,
}: PostCardProps) {
  // Global state from store
  const {
    toggleLike,
    toggleDisLike,
    updatePostDescription,
    toggleBlockPost,
    deletePost,
  } = usePostStore();

  // Local state for searched posts
  const [localLikes, setLocalLikes] = useState(initialLikes);
  const [localDisLikes, setLocalDisLikes] = useState(initialDisLikes);

  const [tempDesc, setTempDesc] = useState(description);
  const [isEditing, setIsEditing] = useState(false);
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const session = useSession();
  const userId = Number(session.data?.user.id);

  // Use either local state or store values based on isSearched
  const likes = isSearched ? localLikes : initialLikes;
  const disLikes = isSearched ? localDisLikes : initialDisLikes;

  // Handle like interaction
  const handleLike = () => {
    if (!userId) return; // Guard clause if no user ID

    if (isSearched) {
      // Handle locally for searched posts
      const userHasLiked = localLikes.some((like) => like.userId === userId);

      if (userHasLiked) {
        // Remove like
        setLocalLikes((prev) => prev.filter((like) => like.userId !== userId));
      } else {
        // Add like and remove dislike if exists
        setLocalLikes((prev) => [
          ...prev,
          { id: Date.now(), userId, postId } as any,
        ]);
        setLocalDisLikes((prev) =>
          prev.filter((dislike) => dislike.userId !== userId)
        );
      }
      toggleLikeAction(postId);
    } else {
      // Use global state management
      toggleLike(postId, userId);
    }
  };

  // Handle dislike interaction
  const handleDisLike = () => {
    if (!userId) return; // Guard clause if no user ID

    if (isSearched) {
      // Handle locally for searched posts
      const userHasDisliked = localDisLikes.some(
        (dislike) => dislike.userId === userId
      );

      if (userHasDisliked) {
        // Remove dislike
        setLocalDisLikes((prev) =>
          prev.filter((dislike) => dislike.userId !== userId)
        );
      } else {
        // Add dislike and remove like if exists
        setLocalDisLikes((prev) => [
          ...prev,
          { id: Date.now(), userId, postId } as any,
        ]);
        setLocalLikes((prev) => prev.filter((like) => like.userId !== userId));
      }
      toggleLikeAction(postId);
    } else {
      // Use global state management
      toggleDisLike(postId, userId);
    }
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
  const { refetch } = useQuery({
    queryKey: ["post", postId],
  });
  useEffect(() => {
    if (isEditing) {
      setValue("tempDesc", description);
    }
  }, [description, isEditing, setValue]);

  // Update local likes/dislikes when props change (for search results that might update)
  useEffect(() => {
    if (isSearched) {
      setLocalLikes(initialLikes);
      setLocalDisLikes(initialDisLikes);
    }
  }, [isSearched, initialLikes, initialDisLikes]);

  const onSubmit = async (data: { tempDesc: string }) => {
    // Don't update global state for searched posts

    if (isSearched) {
      await updatePostDescriptionAction(postId, data.tempDesc);
      refetch();
    } else {
      await updatePostDescription(postId, data.tempDesc);
    }
    setIsEditing(false);
  };
  const router = useRouter();
  // Check if current user has liked or disliked
  const userHasLiked = likes.some((like) => like.userId === userId);
  const userHasDisliked = disLikes.some((disLike) => disLike.userId === userId);

  const user = session.data?.user;
  const isAdmin = user?.isAdmin;
  const isOwner = Number(user?.id) === ownerId;
  const { openDialog } = useAuthDialogStore();

  return (
    <div
      className="md:p-4 rounded-lg mb-5"
      style={{ boxShadow: "0px 2px 50px 0px #A9DEF93D" }}
    >
      <div className="flex flex-col items-start max-md:px-2 max-md:pt-2">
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

          {threeVertVisible && (isAdmin || isOwner) && (
            <div className="ml-auto">
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <ThreeDotsIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {/* <DropdownMenuItem
                  className="text-red-500"
                  onClick={() => toggleBlockPost(postId)}
                >
                  {isBlocked ? "⊝ Unblock" : "⊘ Block"}
                </DropdownMenuItem> */}
                  {isOwner && (
                    <DropdownMenuItem onClick={() => setIsEditing(true)}>
                      ✎ Edit
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuItem
                    className="text-red-500"
                    onClick={async () => {
                      await deletePost(postId);
                      if (isSearched) {
                        router.replace("/");
                      }
                    }}
                  >
                    🗑 Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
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
            <Link href={`/posts/${postId}`}>
              <Image
                src={image}
                alt="post-img"
                className="mx-auto object-scale-down max-h-[600px]"
                width={800}
                height={450}
              />
            </Link>
          )}
        </div>
      </div>
      <div className="flex justify-end mt-4 gap-2 max-md:px-2">
        <LikeIcon
          value={likes.length}
          onClick={user ? handleLike : openDialog}
          className={userHasLiked ? "bg-cusBlue" : ""}
        />
        <DisLikeIcon
          value={disLikes.length}
          onClick={user ? handleDisLike : openDialog}
          className={userHasDisliked ? "bg-cusBlue" : ""}
        />

        <CommentIcon onClick={() => setIsCommentOpen((prev) => !prev)} />
      </div>
      <CommentsSection isCommentOpen={isCommentOpen} postId={postId} />
    </div>
  );
}
