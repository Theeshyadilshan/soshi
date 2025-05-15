import Image from "next/image";
import React, { useState } from "react";
import ShortLikeButton from "./ShortLikeButton";
import ShortDislikeButton from "./ShortDislikeButton";
import ShortCommentButton from "./ShortCommentButton";
import ShortMoreButton from "./ShortMoreButton";
import { useShortUploadStore } from "@/store/useShortStore";
import { useSession } from "next-auth/react";

export type LikeDislike = {
  id: number;
  videoId: string;
  userId: number;
}[];

export default function ShortPlayer({
  thumbnail,
  description,
  likes,
  disLikes,
  videoId,
}: {
  thumbnail: string;
  description: string;
  likes: LikeDislike;
  disLikes: LikeDislike;
  videoId: string;
}) {
  const [showFull, setShowFull] = useState(false);
  const { toggleLike, toggleDisLike } = useShortUploadStore();
  const { data } = useSession();
  const userId = data?.user.id;
  description +=
    description +
    "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.";
  const toggleShow = () => setShowFull((prev) => !prev);
  const handleToggleDisLike = () => {
    if (userId) toggleDisLike(videoId, Number(userId));
  };
  const handleToggleLike = () => {
    if (userId) toggleLike(videoId, Number(userId));
  };
  return (
    <div className="flex items-center gap-3">
      <div className="min-h-[509px] bg-black flex items-center relative">
        <Image
          src={thumbnail}
          alt={"short"}
          width={305}
          height={509}
          className="max-[450px]:w-screen max-[450px]:h-[90svh]"
        />

        <div className="absolute bottom-0 max-w-[305px] max-h-[509px] overflow-auto scrollbar-none">
          <div className="bg-gradient-to-t from-black/80 to-transparent p-2 rounded-md text-white">
            <div className="text-xs prose mb-2 ml-2">
              <div
                dangerouslySetInnerHTML={{
                  __html: showFull
                    ? description
                    : `${description.slice(0, 100)}${
                        description.length > 100 ? "..." : ""
                      }`,
                }}
              />
              {description.length > 100 && (
                <button
                  onClick={toggleShow}
                  className="text-xs font-bold mt-1 cursor-pointer"
                >
                  {showFull ? "Show less" : "Show more"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 max-[450px]:absolute max-[450px]:text-white right-2">
        <ShortLikeButton
          likes={likes}
          toggleLike={handleToggleLike}
          userId={userId ? Number(userId) : null}
        />
        <ShortDislikeButton
          disLikes={disLikes}
          toggleDisLike={handleToggleDisLike}
          userId={userId ? Number(userId) : null}
        />
        <ShortCommentButton videoId={videoId} />
        <ShortMoreButton description={description} videoId={videoId} />
      </div>
    </div>
  );
}
