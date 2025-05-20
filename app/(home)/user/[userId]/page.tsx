"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { getUsersVideos } from "@/actions/video";
import { useParams } from "next/navigation";
import VideoCard from "../../_components/VideoCard";
import { PROFILE_IMG } from "@/lib/utils";

export default function UserVideosPage() {
  const params = useParams();
  const userId = parseInt(params.userId as string);

  const { data, isLoading, error } = useQuery({
    queryKey: ["usersVideos", userId],
    queryFn: () => getUsersVideos(userId),
    enabled: !isNaN(userId),
  });

  if (isLoading)
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );

  if (error || !data?.success)
    return (
      <div className="p-4 text-red-500 text-center">
        Failed to load videos. {data?.error || (error as Error)?.message}
      </div>
    );

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">User Videos</h1>

      {data.videos.length === 0 ? (
        <div className="text-center p-8 text-gray-500">
          No videos found for this user.
        </div>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.videos.map((video) => (
            <VideoCard
              key={video.videoId}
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
        </ul>
      )}
    </div>
  );
}
