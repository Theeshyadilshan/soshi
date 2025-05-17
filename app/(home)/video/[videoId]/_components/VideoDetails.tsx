"use client";
import { addAViewVideoById, createVideoHistory } from "@/actions/video";
import DisLikeIcon from "@/components/DisLikeIcon";
import LikeIcon from "@/components/LikeIcon";
import { formatDateFromNow } from "@/lib/utils";
import { useVideoUploadStore } from "@/store/useVideoStore";
import { useSession } from "next-auth/react";
import Image from "next/image";
import React, { useEffect, useRef } from "react";

interface VideoDetailsProps {
  title: string;
  userName: string;
  views: number;
  createdAt: Date;
  profileImage: string;
  videoId: string;
}

export default function VideoDetails({
  title,
  userName,
  views,
  createdAt,
  profileImage,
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
    <div className="flex justify-between items-center mx-3">
      <div className="flex gap-2 mt-5">
        <Image
          src={profileImage}
          width={50}
          height={50}
          alt="profile"
          className="h-fit"
        />
        <div>
          <h2>{title}</h2>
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
            onClick={() => toggleLike(videoId, userId)}
          />
          <DisLikeIcon
            value={videoDisLikes.length}
            onClick={() => toggleDisLike(videoId, userId)}
          />
        </div>
      ) : (
        <div className="flex gap-2 mt-2">
          <div className="w-10 h-8 rounded-sm bg-gray-300 animate-pulse" />
          <div className="w-10 h-8 rounded-sm bg-gray-300 animate-pulse" />
        </div>
      )}
    </div>
  );
}
