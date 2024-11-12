"use client";
import { useSidebarStore } from "@/store/useSideBarStore";
import { TextAlignLeftIcon } from "@radix-ui/react-icons";
import React from "react";

export default function NavBarDrawerIcon() {
  const { toggleSidebar } = useSidebarStore();

  return (
    <TextAlignLeftIcon
      className="size-10 cursor-pointer max-md:hidden"
      style={{ stroke: "white", strokeWidth: 1 }}
      onClick={toggleSidebar}
    />
  );
}
