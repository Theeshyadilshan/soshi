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
      className={`mt-28 ${
        isOpen ? "w-[calc(100%-302px)]" : "w-[calc(100%-100px)]"
      } transition-width duration-300 ml-auto `}
    >
      {children}
    </div>
  );
}
