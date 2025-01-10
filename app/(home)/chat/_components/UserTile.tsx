"use client";
import Image from "next/image";
import React from "react";

export default function UserTile({ chatId,userName }: { chatId: number,userName:string }) {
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
        src={"/assets/profile.png"}
        alt="profile pic"
        width={50}
        height={50}
      />
      <h3>{userName}</h3>
    </div>
  );
}
