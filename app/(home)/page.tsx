"use client";
import { useSession } from "next-auth/react";
import VideoCard from "./_components/VideoCard";
import { useEffect } from "react";
import { useVideoUploadStore } from "@/store/useVideoStore";
import VideoCardShimmer from "./_components/VideoCardShimmer";
import { PROFILE_IMG } from "@/lib/utils";

export default function Home() {
  const { data: session, status } = useSession();
  const { fetchVideos, videos, videoDataLoading } = useVideoUploadStore();

  useEffect(() => {
    fetchVideos();
  }, []);

  return (
    <div className="grid grid-cols-4 my-5 mx-5 gap-5 max-xl:grid-cols-3 max-lg:grid-cols-2 max-md:grid-cols-1">
      {videoDataLoading
        ? Array.from({ length: 20 }).map((_, key) => (
            <VideoCardShimmer key={key} className="w-full" />
          ))
        : videos.map((video) => (
            <VideoCard
              key={video.id}
              id={video.videoId}
              createdAt={video.createdAt}
              name={video.user.name}
              title={video.title}
              views={video.views}
              profile={video.user.image ?? PROFILE_IMG}
              thumbnail={video.thumbnail}
            />
          ))}
    </div>
  );
}
