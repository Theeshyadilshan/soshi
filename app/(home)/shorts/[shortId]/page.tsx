"use client";

import React, { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ShortPlayer from "../_components/ShortPlayer";
import { getshortById } from "@/actions/short";

export default function Page({
  params: paramsPromise,
}: {
  params: Promise<{ shortId: string }>;
}) {
  const [paused, setPaused] = useState(false);
  const params = use(paramsPromise);

  const { data: shortData, isLoading } = useQuery({
    queryKey: ["short", params.shortId],
    queryFn: async () => {
      const data = await getshortById(params.shortId);
      console.log("Fetched short data:", data);

      if (!data.success) {
        throw new Error("Failed to fetch short");
      }

      return data.short;
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const togglePaused = () => setPaused((prev) => !prev);

  if (isLoading || !shortData) {
    return <div className="text-center p-4">Loading...</div>;
  }

  return (
    <div className="h-[90svh] flex items-center justify-center">
      <div className="flex flex-col items-center">
        <ShortPlayer
          ownerId={shortData.userId}
          videoId={shortData.videoId}
          thumbnail={shortData.thumbnail}
          description={shortData.description}
          likes={shortData.likes}
          disLikes={shortData.disLikes}
          playing={!paused}
          togglePaused={togglePaused}
          isSearched={true}
          threeVertVisible
        />
      </div>
    </div>
  );
}
