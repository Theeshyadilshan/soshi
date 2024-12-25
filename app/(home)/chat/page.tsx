'use client'
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { MdVideoCall, MdOutlineCall } from "react-icons/md";
import Chat from "./_components/Chat";
import { ChatUser, useChatStore } from "@/store/useChatStore";
import { useSearchParams } from "next/navigation";


export default function page() {
  const [user, setUser] = useState<ChatUser | null>(null);
  const { getUserById } = useChatStore();
  const searchParams = useSearchParams();

  useEffect(() => {
    const userId = searchParams.get('userId');
    if (userId) {
      const parsedUserId = parseInt(userId, 10); 
      const user = getUserById(parsedUserId);
      setUser(user || null);
    }
  }, [searchParams])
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
      <Chat/>
    </div>
  );
}
