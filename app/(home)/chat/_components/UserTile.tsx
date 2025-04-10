"use client";
import { PROFILE_IMG } from "@/lib/utils";
import Image from "next/image";
import React from "react";

export default function UserTile({
  chatId,
  userName,
  lastMsg,
}: {
  chatId: number;
  userName: string;
  lastMsg: string;
}) {
  const handleClick = () => {
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.set("chatId", chatId.toString());
    window.history.pushState({}, "", currentUrl.toString());
  };

  return (
    <div
      className="flex items-center gap-2 p-2 mb-1 text-sm bg-[#F6F6F6] rounded-md mx-2 cursor-pointer hover:bg-[#dfdfdf]"
      onClick={handleClick}
    >
      <Image
        src={PROFILE_IMG}
        alt="profile pic"
        width={50}
        height={50}
      />
      <div>
        <h3 className="line-clamp-1">{userName}</h3>

        <h5 className="line-clamp-1 text-sm text-slate-500">
          {lastMsg}
        </h5>
      </div>
    </div>
  );
}
