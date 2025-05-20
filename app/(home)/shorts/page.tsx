"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";

import UpButton from "./_components/UpButton";
import DownButton from "./_components/DownButton";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselApi,
} from "@/components/ui/carousel";
import { useShortUploadStore } from "@/store/useShortStore";
import dynamic from "next/dynamic";

const ShortPlayer = dynamic(() => import("./_components/ShortPlayer"), {
  ssr: false,
});

export default function ShortPage() {
  const [api, setApi] = useState<CarouselApi>();
  const [page, setPage] = useState(1);
  const limit = 5;

  const { fetchshorts, shorts, totalPages, shortDataLoading } =
    useShortUploadStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const togglePaused = () => {
    setPaused((prev) => !prev);
  };

  // Scroll up/down buttons
  const handleUpClick = useCallback(() => {
    if (!api) return;
    api.scrollPrev();
  }, [api]);

  const handleDownClick = useCallback(() => {
    if (!api) return;
    api.scrollNext();
  }, [api]);
  console.log(shortDataLoading, page, totalPages);

  // Initial fetch
  useEffect(() => {
    fetchshorts(page, limit);
  }, [page]);

  // Load next page on last scroll item
  useEffect(() => {
    if (!api) return;

    const handleSelect = () => {
      const current = api.selectedScrollSnap();
      setCurrentIndex(current);
      setPaused(false);
      const max = api.scrollSnapList().length - 2;
      if (current === max && (totalPages === null || page < totalPages)) {
        setPage((prev) => prev + 1);
      }
    };

    api.on("select", handleSelect);
    return () => {
      api.off("select", handleSelect);
    };
  }, [api]);

  return (
    <div className="h-[90svh]">
      <Carousel orientation="vertical" setApi={setApi} className="p-0 m-0">
        <CarouselContent className="h-[90svh] p-0 m-0">
          {shorts.map((short, index) => (
            <CarouselItem key={short.id} className="p-0 m-0">
              <div className="flex flex-col items-center justify-center h-[90svh]">
                <ShortPlayer
                  ownerId={short.userId}
                  videoId={short.videoId}
                  thumbnail={short.thumbnail}
                  description={short.description}
                  likes={short.likes}
                  disLikes={short.disLikes}
                  playing={paused ? false : index === currentIndex}
                  togglePaused={togglePaused}
                />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      {/* Navigation buttons */}
      <div className="fixed right-3 top-[50%] flex flex-col gap-3 max-lg:hidden">
        <UpButton onClick={handleUpClick} />
        <DownButton onClick={handleDownClick} />
      </div>
    </div>
  );
}
