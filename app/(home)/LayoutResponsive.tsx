"use client";
import { useSidebarStore } from "@/store/useSideBarStore";
import React from "react";

export default function LayoutResponsive({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isOpen } = useSidebarStore();

  return (
    <div
      className={`md:mt-28 mt-24 ${
        isOpen ? "md:w-[calc(100%-302px)]" : "md:w-[calc(100%-100px)]"
      } transition-width duration-300 md:ml-auto w-full`}
    >
        <div className="max-w-[1400px] mx-auto">
           {children}  
        </div>
     
    </div>
  );
}
