"use client";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import Profile from "@/public/assets/profile.png";
import CallButton from "./CallButton";
import { MdCallEnd, MdCall } from "react-icons/md";
import { IoMdMicOff, IoMdMic } from "react-icons/io";
import { FaVideo } from "react-icons/fa";
import { useCallStore } from "@/store/useCallStore";
import { useSocketIO } from "@/providers/SocketContextProvider";
import { useSession } from "next-auth/react";
import { CallOption, MediaConnection } from "peerjs";

export default function Call() {
  const [userStream, setUserStream] = useState<MediaStream | null>(null);
  const [activeCall, setActiveCall] = useState<MediaConnection | null>(null);

  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const localAudioRef = useRef<HTMLAudioElement | null>(null);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  const { peer } = useSocketIO();
  const { data } = useSession();
  const {
    setIsIncomingCall,
    setIsIncomingVideoCall,
    setIsAnswered,
    setIAmCalling,
    setCall,
    incomingCall,
    isCallAnswered,
    iAmCalling,
    user,
    callType,
    setUser,
  } = useCallStore();
  const { socket } = useSocketIO();
  const [timeLeft, setTimeLeft] = useState(0);
  const [timer, setTimer] = useState<string>("00:00");
  // const handleEndCall = async () => {
  //   if (user) {
  //     socket?.emit("end-call", { channel: user.id });
  //     setIsIncomingCall(false);
  //     setIsIncomingVideoCall(false);
  //     setUser(undefined);
  //     setIsAnswered(false);
  //     setIAmCalling(false);
  //   }
  // };

  const callPeer = () => {
    if (userStream && peer && callType.user && user) {
      const callOptions: CallOption = {
        metadata: { user: callType.user, type: callType.type },
      };
      const call = peer.call(user.id.toString(), userStream, callOptions);

      if (!call) {
        console.log(peer);

        console.log(call);
        console.error("Peer call failed: call is undefined.d");
        return;
      }
      call.on("stream", (stream: MediaStream) => {
        if (remoteAudioRef.current && callType.type == "audio") {
          remoteAudioRef.current.srcObject = stream;
        }
        if (remoteVideoRef.current && callType.type == "video") {
          remoteVideoRef.current.srcObject = stream;
        }
      });
      setActiveCall(call);
    }
  };

  const answerCall = () => {
    console.log(incomingCall!.metadata.type, userStream);
    if (incomingCall && userStream) {
      console.log(incomingCall.metadata.type);
      incomingCall.answer(userStream);
      incomingCall.on("stream", (stream: MediaStream) => {
        if (remoteAudioRef.current && incomingCall.metadata.type === "audio") {
          console.log("answered");

          remoteAudioRef.current.srcObject = stream;
        }
        if (remoteVideoRef.current && incomingCall.metadata.type === "video") {
          remoteVideoRef.current.srcObject = stream;
        }
      });
      socket?.emit("answer-call", { channel: user?.id });
      setActiveCall(incomingCall);
      setIsAnswered(true);
    }
  };

  const endCall = () => {
    if (activeCall) {
      activeCall.close();
    }

    socket?.emit("end-call", { channel: user?.id });
    setActiveCall(null);
    setCall(null, null);
    setIAmCalling(true);
    setUser(undefined);
    setIsIncomingCall(null);
    setIsAnswered(false);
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

  useEffect(() => {
    if (callType.type === "audio" || incomingCall?.metadata.type === "audio") {
      navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
        setUserStream(stream);
        if (localAudioRef.current) {
          localAudioRef.current.srcObject = stream;
        }
      });
    }

    if (callType.type === "video" || incomingCall?.metadata.type === "video")
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: true })
        .then((stream) => {
          setUserStream(stream);
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
        });
  }, [incomingCall]);

  useEffect(() => {
    if (userStream) {
      callPeer();
    }
  }, [userStream]);

  useEffect(() => {
    return () => {
      if (userStream) {
        userStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);
  return (
    <>
      <div className="h-[100vh] p-10 fixed top-0 bg-white z-10 w-full">
        <div className="border border-black h-full">
          <div className="flex justify-end">
            <video
              ref={localVideoRef}
              autoPlay
              muted
              className="md:m-3 w-[250px] max-md:w-[80px] absolute rounded-md"
            ></video>
          </div>
          <div className="flex flex-col justify-center items-center h-full">
            <div className="flex flex-col justify-center items-center">
              {isCallAnswered &&
              (incomingCall?.metadata.type === "video" ||
                callType.type === "video") ? (
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  className="md:m-3 w-[625px] max-md:w-[450px] max-md:h-[300px] h-[500px]"
                ></video>
              ) : (
                <Image
                  width={185}
                  height={185}
                  alt="profile-pic"
                  src={user?.image ?? Profile}
                />
              )}
              <h3 className="text-base mt-1">{user?.name}</h3>
            </div>
            <div className="flex flex-col justify-center items-center">
              <h4 className="text-sm">{isCallAnswered ? timer : "Ringing"}</h4>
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
                  onClick={answerCall}
                  className="bg-green-500"
                  icon={MdCall}
                />
              )}
              <CallButton
                onClick={endCall}
                className="bg-red-500"
                icon={MdCallEnd}
              />
            </div>
          </div>
          <audio ref={localAudioRef} autoPlay muted></audio>
          <audio ref={remoteAudioRef} autoPlay></audio>
        </div>
      </div>
    </>
  );
}
