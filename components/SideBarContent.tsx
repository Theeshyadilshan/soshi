"use client";
import React, { useEffect } from "react";
import SideBarNavItem from "./SideBarNavItem";
import {
  ArchiveIcon,
  ChatBubbleIcon,
  GearIcon,
  HomeIcon,
  PersonIcon,
  ReaderIcon,
} from "@radix-ui/react-icons";
import { BarChart3Icon } from "lucide-react";
import SideBarFollowingItem from "./SideBarFollowingItem";
import { useSession } from "next-auth/react";
import { useSidebarStore } from "@/store/useSideBarStore";

export default function SideBarContent() {
  const { data } = useSession();
  const { getFollowings, followings, loading } = useSidebarStore();

  useEffect(() => {
    getFollowings();
  }, []);

  return (
    <div>
      <div>
        <span className="text-slate-500 text-sm">Explore Panel</span>
        <div className="h-[1px] bg-slate-500" />
      </div>
      <div className="my-5">
        <SideBarNavItem href="/" Icon={HomeIcon} text="Home" />
        <SideBarNavItem href="/shorts" Icon={ArchiveIcon} text="Shorts" />
        <SideBarNavItem href="/posts" Icon={ReaderIcon} text="Post" />
        {data?.user?.isAdmin && (
          <SideBarNavItem
            href="/analytics/recommendations"
            Icon={BarChart3Icon}
            text="Analytics"
          />
        )}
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
            <SideBarNavItem
              href={`/user/${data.user.id}`}
              Icon={PersonIcon}
              text="Profile"
            />
            <SideBarNavItem href="/" Icon={GearIcon} text="Settings" />
          </div>
          <div className="mt-3">
            <span className="text-slate-500 text-sm">Following</span>
            <div className="h-[1px] bg-slate-500" />
          </div>
          <div className="my-5">
            {!loading
              ? followings.map((following) => (
                  <SideBarFollowingItem
                    key={following.id}
                    href={`/user/${following.id}`}
                    text={following.name}
                    image={following.image}
                  />
                ))
              : Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-5 px-5 py-2">
                    <div className="size-10 bg-gray-300 rounded-sm animate-pulse" />
                    <div className="flex-1 h-3 bg-gray-300 rounded animate-pulse" />
                  </div>
                ))}
          </div>
        </div>
      )}
    </div>
  );
}
