"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { MdVideoCall, MdOutlineCall } from "react-icons/md";
import Chat, { Messages } from "./_components/Chat";
import { ChatUser, useChatStore } from "@/store/useChatStore";
import ChatMain from "@/public/assets/chat-main.png";
import { useSearchParams } from "next/navigation";
import { useChats } from "@/hooks/useChats";
import { useSession } from "next-auth/react";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useInView } from "react-intersection-observer";
import { useCheckOnlineStore } from "@/store/useCheckOnlineStore";
import { useCallStore } from "@/store/useCallStore";
import { startCall } from "@/actions/call";
import { useSocketIO } from "@/providers/SocketContextProvider";
import { PROFILE_IMG } from "@/lib/utils";

export default function page() {
  const [chatId, setChatId] = useState<string | null>();
  const { getChatDataById, addMessage } = useChats();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  // const { channel } = usePusher();
  const { socket } = useSocketIO();
  const { updateUserStatus, userIds } = useCheckOnlineStore();
  // const { presenceChannel, subscriptionSucceeded } = usePusher();
  const {
    setIsIncomingCall,
    setIsIncomingVideoCall,
    setUser,
    setIAmCalling,
    setCall,
  } = useCallStore();

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    getChatDataById(chatId ? parseInt(chatId) : 0);
  const messages =
    (data?.pages.flatMap((page) => page?.messages) as Messages[]) ?? [];
  const receiver = data?.pages[0]?.users.filter(
    (user) => user.id !== Number(session?.user.id)
  )[0];
  const caller = data?.pages[0]?.users.filter(
    (user) => user.id === Number(session?.user.id)
  )[0];
  const receiverId = receiver?.id;
  const receiverName = receiver?.name;

  const { ref: loadMoreRef, inView } = useInView({
    triggerOnce: false,
    onChange: (inView) => {
      if (inView && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    threshold: 0.5,
  });

  // useEffect(() => {
  //   if (receiverId && presenceChannel && subscriptionSucceeded) {
  //     updateUserStatus(
  //       receiverId.toString(),
  //       presenceChannel.members.get(receiverId.toString()) ? true : false
  //     );
  //   }
  // }, [receiverId, presenceChannel, subscriptionSucceeded]);
  useEffect(() => {
    const fetchUserStatus = async () => {
      try {
        const response = await fetch(`/api/user-status?userId=${receiverId}`);
        if (!response.ok) {
          throw new Error(`Error: ${response.statusText}`);
        }
        const data = await response.json();
        updateUserStatus(data.userId, data.online);
      } catch (error) {
        console.error("Failed to fetch user status:", error);
      }
    };
    if (receiverId) fetchUserStatus();
  }, [receiverId]);

  useEffect(() => {
    const chatId = searchParams.get("chatId");
    setChatId(chatId);
  }, [searchParams]);

  useEffect(() => {
    if (socket)
      socket.on("new-message", (data: any) => {
        addMessage(data.chatId, data.message, data.senderId);
      });
  }, [socket]);

  if (isLoading) {
    return (
      <div className="px-[2svh] h-[90svh] flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }
  const handleStartAudioCall = () => {
    if (receiver && caller) {
      setCall(caller, "audio");
      setIAmCalling(true);
      setUser(receiver);
    }
  };
  const handleStartVideoCall = () => {
    if (receiver && caller) {
      setCall(caller, "video");
      setIAmCalling(true);
      setUser(receiver);
    }
  };
  if (!chatId) {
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
            src={PROFILE_IMG}
            alt="profile"
            width={50}
            height={50}
          />
          <div className="flex flex-col justify-center">
            <h4 className="text-sm font-medium">{receiverName}</h4>
            <span
              className={`text-[12px] font-medium ${
                receiverId &&
                userIds.find((user) => user.id === receiverId.toString())
                  ?.online
                  ? "text-green-500"
                  : "text-red-500"
              }`}
            >
              {receiverId &&
              userIds.find((user) => user.id === receiverId.toString())?.online
                ? "Online"
                : "Offline"}
            </span>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <div
            className="border-2 border-black rounded-md p-2 cursor-pointer bg-primary-hover-blue"
            onClick={handleStartVideoCall}
          >
            <MdVideoCall size={20} />
          </div>
          <div
            className="border-2 border-black rounded-md p-2 cursor-pointer bg-primary-hover-blue"
            onClick={handleStartAudioCall}
          >
            <MdOutlineCall size={20} />
          </div>
        </div>
      </div>
      <Chat
        receiverId={receiverId}
        // key={chatId}
        messages={messages ?? []}
        chatId={chatId}
        ref={loadMoreRef}
        isFetchingNextPage={isFetchingNextPage}
      />
    </div>
  );
}
