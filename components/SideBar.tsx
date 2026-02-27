"use client";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import SideBarNavSmallItem from "./SideBarNavSmallItem";
import { useSidebarStore } from "@/store/useSideBarStore";
import {
  ReaderIcon,
  ChatBubbleIcon,
  ArchiveIcon,
  PersonIcon,
  GearIcon,
  BarChartIcon,
} from "@radix-ui/react-icons";
import SideBarContent from "./SideBarContent";
import { useSession } from "next-auth/react";

const sidebarVariants = {
  open: { width: 302 },
  closed: { width: 100 },
};

export default function SideBar() {
  const { isOpen } = useSidebarStore();
  const [mounted, setMounted] = useState(false);
  const { data } = useSession();

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="max-md:hidden mt-[10svh]">
      {isOpen ? (
        <motion.div
          initial={mounted ? "closed" : false}
          animate="open"
          exit="closed"
          variants={sidebarVariants}
          transition={{ duration: 0.3 }}
          className="w-[302px] px-4 py-4 fixed overflow-y-auto h-[88svh]"
        >
          <SideBarContent />
        </motion.div>
      ) : (
        <motion.div
          initial={mounted ? "open" : false}
          animate="closed"
          exit="open"
          variants={sidebarVariants}
          transition={{ duration: 0.3 }}
          className="py-5 overflow-y-auto px-3  h-[88svh] fixed w-[302px]"
        >
          <SideBarNavSmallItem href="/" Icon={PersonIcon} text="Profile" />
          <SideBarNavSmallItem
            href="/shorts"
            Icon={ArchiveIcon}
            text="Shorts"
          />
          <SideBarNavSmallItem href="/posts" Icon={ReaderIcon} text="Post" />
          {data?.user?.isAdmin && (
            <SideBarNavSmallItem
              href="/analytics/recommendations"
              Icon={BarChartIcon}
              text="Analytics"
            />
          )}
          {data?.user && (
            <div>
              <SideBarNavSmallItem
                href="/chat"
                Icon={ChatBubbleIcon}
                text="Chat"
              />
              <SideBarNavSmallItem
                href={`/user/${data.user.id}`}
                Icon={PersonIcon}
                text="Profile"
              />
              <SideBarNavSmallItem href="/" Icon={GearIcon} text="Settings" />
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
