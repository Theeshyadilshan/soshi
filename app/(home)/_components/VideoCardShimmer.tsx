'use client'
import { cn } from "@/lib/utils";
import React from "react";

export default function VideoCardShimmer({
  className,
}: {
  className?: string;
}) {
  return (
  
      <div className="animate-pulse mx-auto w-full">
        <div
          className={cn(
            "w-[300px] h-[180px] bg-gray-300 rounded-sm aspect-video",
            className
          )}
        ></div>
        <div className="flex gap-2 mt-1">
          <div className="w-[45px] h-[49px] bg-gray-300 rounded-full"></div>
          <div className="flex flex-col gap-1 flex-1">
            <div className="h-4 bg-gray-300 rounded w-3/4"></div>
            <div className="h-3 bg-gray-200 rounded w-1/4"></div>
            <div className="h-3 bg-gray-200 rounded w-2/5"></div>
          </div>
        </div>
    </div>
  );
}
