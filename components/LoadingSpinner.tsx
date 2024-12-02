import { cn } from "@/lib/utils";
import React from "react";

export default function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div className="my-2 flex items-center justify-center">
       <div
      className={cn(
        "spinner-border animate-spin size-8 border-primary rounded-full border-t-white border-[3px] ",
        className
      )}
    /> 
    </div>
    
  );
}
