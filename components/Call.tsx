"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import Profile from "@/public/assets/profile.png";
import CallButton from "./CallButton";
import { MdCallEnd, MdCall } from "react-icons/md";
import { IoMdMicOff, IoMdMic } from "react-icons/io";
import { FaVideo } from "react-icons/fa";
import { useCallStore } from "@/store/useCallStore";
// import { usePusher } from "@/providers/SocketContextProvider";
import { endCall } from "@/actions/call";
import { useSocketIO } from "@/providers/SocketContextProvider";

export default function Call() {
  const {
    isIncomingCall,
    isIncomingVideoCall,
    setIsIncomingCall,
    setIsIncomingVideoCall,
    user,
    setUser,
  } = useCallStore();
  const { socket } = useSocketIO();
  // const { channel } = usePusher();
  // useEffect(() => {
  //   if (channel) {
  //     channel.bind("new-call", (data: any) => {
  //       console.log('incoming call');

  //       setIsIncomingCall(true);
  //       setUser(data.caller);
  //     });
  //     channel.bind("end-call", (data: any) => {
  //       console.log('call ended');

  //       setIsIncomingCall(false);
  //       setIsIncomingVideoCall(false);
  //       setUser(undefined);
  //     });
  //   }
  // }, [channel]);
  const handleEndCall = async () => {
    if (user) {
      socket?.emit("end-call", { channel: user.id });
      setIsIncomingCall(false);
      setIsIncomingVideoCall(false);
      setUser(undefined);
    }
  };
  return (
    <>
      {(isIncomingCall || isIncomingVideoCall) && (
        <div className="h-[100vh] p-10 fixed top-0 bg-white z-10 w-full">
          <div className="border border-black h-full">
            <div className="flex flex-col justify-center items-center h-full">
              <div className="flex flex-col justify-center items-center">
                <Image
                  width={185}
                  height={185}
                  alt="profile-pic"
                  src={user?.image ?? Profile}
                />
                <h3 className="text-base mt-1">{user?.name}</h3>
                <h4 className="text-sm">Ringing</h4>
              </div>
              <div className="flex gap-4 items-center mt-4">
                <CallButton
                  onClick={function (): void {
                    throw new Error("Function not implemented.");
                  }}
                  icon={IoMdMicOff}
                />
                <CallButton
                  onClick={function (): void {
                    throw new Error("Function not implemented.");
                  }}
                  icon={FaVideo}
                />
                <CallButton
                  onClick={function (): void {
                    throw new Error("Function not implemented.");
                  }}
                  icon={IoMdMic}
                />
                <CallButton
                  onClick={function (): void {
                    throw new Error("Function not implemented.");
                  }}
                  className="bg-green-500"
                  icon={MdCall}
                />
                <CallButton
                  onClick={handleEndCall}
                  className="bg-red-500"
                  icon={MdCallEnd}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
