"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { MdVideoCall, MdOutlineCall } from "react-icons/md";
import Chat from "./_components/Chat";
import { ChatUser, useChatStore } from "@/store/useChatStore";
import ChatMain from "@/public/assets/chat-main.png";
import { useSearchParams } from "next/navigation";

export default function page() {
  const [user, setUser] = useState<ChatUser | null>();
  const { getUserById } = useChatStore();
  const searchParams = useSearchParams();

  useEffect(() => {
    const userId = searchParams.get("userId");
    if (userId) {
      const parsedUserId = parseInt(userId, 10);
      const user = getUserById(parsedUserId);
      setUser(user);
    } else {
      setUser(null);
    }
  }, [searchParams]);

  if (!user) {
    return (
      <div className="px-[2svh] h-[90svh] flex items-center justify-center">
        <div>
          <Image
            src={ChatMain}
            alt="logo"
            width={197 * 2}
            height={186 * 2}
            className="max-md:hidden mx-auto w-[197px] h-[186px]"
          />
          <h1 className="text-[32px] font-bold text-center mt-2 text-[#12395D]">
            Welcome to SHOSI chat !
          </h1>
          <h3 className="text-[14px] font-medium text-center text-[#12395D]">
            Connect with friends and start conversations.
          </h3>
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="flex justify-between items-center border-b-[1px] border-[#2C3E5066] px-[2svh] h-[9svh]">
        <div className="flex gap-2">
          <Image
            src={"/assets/profile.png"}
            alt="profile"
            width={50}
            height={50}
          />
          <div className="flex flex-col justify-center">
            <h4 className="text-sm font-medium">{user?.name}</h4>
            <span className="text-green-500 text-[12px] font-medium">
              Active
            </span>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <div className="border-2 border-black rounded-md p-2 cursor-pointer bg-secondary">
            <MdVideoCall size={20} />
          </div>
          <div className="border-2 border-black rounded-md p-2 cursor-pointer bg-secondary">
            <MdOutlineCall size={20} />
          </div>
        </div>
      </div>
      <Chat />
    </div>
  );
}
