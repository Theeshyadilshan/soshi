"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import Profile from "@/public/assets/profile.png";
import CallButton from "./CallButton";
import { MdCallEnd, MdCall } from "react-icons/md";
import { IoMdMicOff, IoMdMic } from "react-icons/io";
import { FaVideo } from "react-icons/fa";
import { useCallStore } from "@/store/useCallStore";
import { useSocketIO } from "@/providers/SocketContextProvider";

export default function Call() {
  const {
    isIncomingCall,
    isIncomingVideoCall,
    setIsIncomingCall,
    setIsIncomingVideoCall,
    setIsAnswered,
    setIAmCalling,
    isCallAnswered,
    iAmCalling,
    user,
    setUser,
  } = useCallStore();
  const { socket } = useSocketIO();
  const [timeLeft, setTimeLeft] = useState(0);
  const [timer, setTimer] = useState<string>("00:00");
  const handleEndCall = async () => {
    if (user) {
      socket?.emit("end-call", { channel: user.id });
      setIsIncomingCall(false);
      setIsIncomingVideoCall(false);
      setUser(undefined);
      setIsAnswered(false);
      setIAmCalling(false);
    }
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isCallAnswered) {
      interval = setInterval(() => {
        setTimeLeft((prevTime) => {
          const newTime = prevTime + 1;
          const minutes = Math.floor(newTime / 60);
          const seconds = newTime % 60;
          setTimer(
            `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
              2,
              "0"
            )}`
          );
          return newTime;
        });
      }, 1000);
    }

    return () => {
      clearInterval(interval);
      setTimeLeft(0);
      setTimer("00:00");
    };
  }, [isCallAnswered]);

  const handleAnswerCall = () => {
    if (user) {
      socket?.emit("answer-call", { channel: user.id });
      setIsAnswered(true);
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

                <h4 className="text-sm">
                  {isCallAnswered ? timer : "Ringing"}
                </h4>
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
                {!iAmCalling && (
                  <CallButton
                    onClick={handleAnswerCall}
                    className="bg-green-500"
                    icon={MdCall}
                  />
                )}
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
