"use client";
import React, { useRef, useState } from "react";
import ShortPlayer from "./_components/ShortPlayer";
import UpButton from "./_components/UpButton";
import DownButton from "./_components/DownButton";
import { Carousel, CarouselContent, CarouselItem, CarouselApi } from "@/components/ui/carousel";
import { useCallback } from "react";

export default function ShortPage() {
  const [api, setApi] = useState<CarouselApi>();

  const handleUpClick = useCallback(() => {
    if (!api) return;
    api.scrollPrev();
  }, [api]);

  const handleDownClick = useCallback(() => {
    if (!api) return;
    api.scrollNext();
  }, [api]);

  return (
    <div className="h-[90svh]">
      <Carousel orientation="vertical" setApi={setApi} className="p-0 m-0">
        <CarouselContent className="h-[90svh] p-0 m-0">
          {Array.from({ length: 5 }).map((_, index) => (
            <CarouselItem key={index}  className="p-0 m-0">
              <div
                key={index}
                className="flex flex-col items-center justify-center h-[90svh]"
                // style={{
                //   background: index % 2 === 0 ? "red" : "green",
                // }}
              >
                <ShortPlayer />
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      <div className="fixed right-3 top-[50%] flex flex-col gap-3 max-lg:hidden">
        <UpButton onClick={handleUpClick} />
        <DownButton onClick={handleDownClick} />
      </div>
    </div>
  );
}