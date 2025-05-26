"use client";
import VideoCard from "@/app/(home)/_components/VideoCard";
import VideoCardShimmer from "@/app/(home)/_components/VideoCardShimmer";
import { PROFILE_IMG } from "@/lib/utils";
import { useVideoUploadStore } from "@/store/useVideoStore";
import React, { useEffect } from "react";

export default function RecommendedVideos({ videoId }: { videoId: string }) {
  const {
    fetchVideoRecommendations,
    videoRecommendationsLoading,
    videoRecommendations,
  } = useVideoUploadStore();
  useEffect(() => {
    fetchVideoRecommendations(videoId);
  }, []);
  return (
    <div className="pr-3 max-xl:pl-3 mt-3 mx-auto min-w-[300px]">
      {videoRecommendationsLoading ? (
        Array.from({ length: 10 }).map((_, index) => (
          <div className="flex flex-col items-center mb-3" key={index}>
            <VideoCardShimmer className="w-full"/>
          </div>
        ))
      ) : (
        <div className="flex flex-col gap-3  mx-auto">
          {videoRecommendations.map((video) => (
            <VideoCard
              key={video.id}
              id={video.videoId}
              title={video.title}
              name={video.user.name}
              views={video.views}
              createdAt={video.createdAt}
              thumbnail={video.thumbnail}
              profile={video.user.image ?? PROFILE_IMG}
              description={video.description}
              thumbnailKey={video.thumbnailKey}
            />
          ))}
        </div>
      )}
    </div>
  );
}
