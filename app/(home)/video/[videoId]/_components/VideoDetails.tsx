"use client";
import { addAViewVideoById, createVideoHistory } from "@/actions/video";
import DisLikeIcon from "@/components/DisLikeIcon";
import LikeIcon from "@/components/LikeIcon";
import { formatDateFromNow } from "@/lib/utils";
import { useVideoUploadStore } from "@/store/useVideoStore";
import { useSession } from "next-auth/react";
import Image from "next/image";
import React, { useEffect, useRef } from "react";
import VideoAction from "./VideoAction";
import { useAuthDialogStore } from "@/store/useAuthDialogStore";

interface VideoDetailsProps {
  title: string;
  userName: string;
  views: number;
  createdAt: Date;
  description: string;
  thumbnail: string;
  thumbnailKey: string | null;
  profileImage: string;
  videoId: string;
  ownerId: number;
}

export default function VideoDetails({
  title,
  userName,
  views,
  createdAt,
  description,
  thumbnail,
  thumbnailKey,
  profileImage,
  ownerId,
  videoId,
}: VideoDetailsProps) {
  const {
    getVideoLikesAndDisLikes,
    videoLikes,
    videoDisLikes,
    videoLikeDislikesLoading,
    toggleDisLike,
    toggleLike,
  } = useVideoUploadStore();
  const { data } = useSession();
  const userId = Number(data?.user.id);
  const ref = useRef(true);

  const user = data?.user;
  const isAdmin = user?.isAdmin;
  const isOwner = Number(user?.id) === ownerId;
  const { openDialog } = useAuthDialogStore();

  useEffect(() => {
    if (ref.current) {
      addAViewVideoById(videoId);
      ref.current = false;
    }
  }, []);

  useEffect(() => {
    getVideoLikesAndDisLikes(videoId);
  }, [videoId]);

  useEffect(() => {
    if (userId && videoId) createVideoHistory(videoId);
  }, [userId, videoId]);

  return (
    <div className="flex justify-between items-center mx-3 gap-2">
      <div className="flex gap-2 mt-5">
        <Image
          src={profileImage}
          width={50}
          height={50}
          alt="profile"
          className="h-fit"
        />
        <div>
          <h2 className="line-clamp-1">{title}</h2>
          <h4 className="text-[10px] text-slate-500">{userName}</h4>
          <h4 className="text-[10px] text-slate-500">
            {views} views . {formatDateFromNow(createdAt)}
          </h4>
        </div>
      </div>
      {!videoLikeDislikesLoading ? (
        <div className="flex gap-2 mt-2">
          <LikeIcon
            value={videoLikes.length}
            onClick={() => {
              user ? toggleLike(videoId, userId) : openDialog();
            }}
          />
          <DisLikeIcon
            value={videoDisLikes.length}
            onClick={() => {
              user ? toggleDisLike(videoId, userId) : openDialog();
            }}
          />
          {(isOwner || isAdmin) && (
            <VideoAction
              videoId={videoId}
              title={title}
              description={description}
              thumbnail={thumbnail}
              thumbnailKey={thumbnailKey}
              ownerId={ownerId}
            />
          )}
        </div>
      ) : (
        <div className="flex gap-2 mt-2">
          <div className="w-10 h-8 rounded-sm bg-gray-300 animate-pulse" />
          <div className="w-10 h-8 rounded-sm bg-gray-300 animate-pulse" />
          {(isOwner || isAdmin) && (
            <div className="w-10 h-8 rounded-sm bg-gray-300 animate-pulse" />
          )}
        </div>
      )}
    </div>
  );
}
