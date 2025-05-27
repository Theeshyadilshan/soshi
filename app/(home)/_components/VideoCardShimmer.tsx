'use client'
import { cn } from "@/lib/utils";
import React from "react";

export default function VideoCardShimmer({
  className,
}: {
  className?: string;
}) {
  return (
    <div className="group mx-auto w-full max-w-[320px]">
      {/* Video Thumbnail Shimmer */}
      <div
        className={cn(
          "relative w-full h-[155px] bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 rounded-xl overflow-hidden",
          "before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_2s_infinite]",
          "before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent",
          "shadow-sm hover:shadow-md transition-shadow duration-300",
          className
        )}
        style={{
          backgroundSize: '400% 400%',
          animation: 'gradient 3s ease infinite',
        }}
      >
        {/* Play button overlay shimmer */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 bg-white/20 rounded-full animate-pulse" />
        </div>
      </div>

      {/* Content Area */}
      <div className="flex gap-3 mt-3 px-1">
        {/* Avatar Shimmer */}
        <div className="flex-shrink-0">
          <div 
            className="w-9 h-9 bg-gradient-to-br from-slate-300 via-slate-200 to-slate-300 rounded-full relative overflow-hidden"
            style={{
              backgroundSize: '400% 400%',
              animation: 'gradient 3s ease infinite 0.5s',
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-[shimmer_2s_infinite_0.5s]" />
          </div>
        </div>

        {/* Text Content Shimmer */}
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          {/* Title Lines */}
          <div className="space-y-2">
            <div 
              className="h-4 bg-gradient-to-r from-slate-300 via-slate-200 to-slate-300 rounded-md relative overflow-hidden"
              style={{
                width: '85%',
                backgroundSize: '400% 400%',
                animation: 'gradient 3s ease infinite 1s',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-[shimmer_2s_infinite_1s]" />
            </div>
            <div 
              className="h-4 bg-gradient-to-r from-slate-300 via-slate-200 to-slate-300 rounded-md relative overflow-hidden"
              style={{
                width: '65%',
                backgroundSize: '400% 400%',
                animation: 'gradient 3s ease infinite 1.2s',
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-[shimmer_2s_infinite_1.2s]" />
            </div>
          </div>

          {/* Metadata */}
          
        </div>
      </div>

      <style jsx>{`
        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(100%);
          }
        }
        
        @keyframes gradient {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }
      `}</style>
    </div>
  );
}
