'use client'
import React from "react";
import SideBarNavItem from "./SideBarNavItem";
import {
  ArchiveIcon,
  ChatBubbleIcon,
  GearIcon,
  HomeIcon,
  PersonIcon,
  ReaderIcon,
} from "@radix-ui/react-icons";
import SideBarFollowingItem from "./SideBarFollowingItem";
import { useSession } from "next-auth/react";

export default function SideBarContent() {
  const { data } = useSession();
  return (
    <div>
      <div>
        <span className="text-slate-500 text-sm">Explore Panel</span>
        <div className="h-[1px] bg-slate-500" />
      </div>
      <div className="my-5">
        <SideBarNavItem href="/" Icon={HomeIcon} text="Home" />
        <SideBarNavItem href="/" Icon={ArchiveIcon} text="Shorts" />
        <SideBarNavItem href="/posts" Icon={ReaderIcon} text="Post" />
        {data?.user && (
          <SideBarNavItem href="/chat" Icon={ChatBubbleIcon} text="Chat" />
        )}
      </div>
      {data?.user && (
        <div>
          <div className="mt-3">
            <span className="text-slate-500 text-sm">Profile And Settings</span>
            <div className="h-[1px] bg-slate-500" />
          </div>
          <div className="my-5">
            <SideBarNavItem href={`/user/${data.user.id}`} Icon={PersonIcon} text="Profile" />
            <SideBarNavItem href="/" Icon={GearIcon} text="Settings" />
          </div>
          <div className="mt-3">
            <span className="text-slate-500 text-sm">Following</span>
            <div className="h-[1px] bg-slate-500" />
          </div>
          <div className="my-5">
            {Array.from({ length: 10 }).map((_, idx) => (
              <SideBarFollowingItem key={idx} href="/" text="Nadina Thenuka" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
