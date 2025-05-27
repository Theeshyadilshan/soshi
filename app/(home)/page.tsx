"use client";


import { useEffect, useState } from "react";
import { useVideoUploadStore } from "@/store/useVideoStore";
import VideoCardShimmer from "./_components/VideoCardShimmer";
import { PROFILE_IMG } from "@/lib/utils";
import { useInView } from "react-intersection-observer";
import dynamic from "next/dynamic";

const VideoCard = dynamic(() => import("./_components/VideoCard"), {
  ssr: false,
});

export default function Home() {
  const { fetchVideos, videos, videoDataLoading,totalPages,clearVideos } = useVideoUploadStore();
  const [page, setPage] = useState(1);
  const { ref, inView } = useInView({
    threshold: 1,
  });

  useEffect(() => {
      fetchVideos(page, 12);
  }, [page]);
  
  useEffect(() => {
    if (inView && !videoDataLoading && (totalPages === null || page < totalPages)) {
      setPage((prev) => prev + 1);
    }
  }, [inView, videoDataLoading, totalPages]);

  useEffect(() => {
    
    return () => {
      clearVideos()
    };
  }, []);
  
  return (
    <div className="grid grid-cols-4 my-5 mx-5 gap-5 max-xl:grid-cols-3 max-lg:grid-cols-2 max-md:grid-cols-1">
      {videos.map((video, index) => {
      const isLast = index === videos.length - 1;
      return (
        <VideoCard
          key={video.id}
          ref={isLast ? ref : null}
          id={video.videoId}
          createdAt={video.createdAt}
          description={video.description}
          name={video.user.name}
          title={video.title}
          views={video.views}
          profile={video.user.image ?? PROFILE_IMG}
          thumbnail={video.thumbnail}
          thumbnailKey={video.thumbnailKey}
        />
      );
    })}

      {videoDataLoading &&
        Array.from({ length: 12 }).map((_, key) => (
          <VideoCardShimmer key={key} className="w-full" />
        ))}
    </div>
  );
}
