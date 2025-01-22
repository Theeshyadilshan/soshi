"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useSession } from "next-auth/react";
import { useCheckOnlineStore } from "@/store/useCheckOnlineStore";
import { useCallStore } from "@/store/useCallStore";

interface SocketIOContextType {
  socket: Socket | null;
}

const SocketIOContext = createContext<SocketIOContextType | undefined>(
  undefined
);

export const SocketIOProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { data: session } = useSession();
  const [socket, setSocket] = useState<Socket | null>(null);
  const { updateUserStatus, userIds } = useCheckOnlineStore();
  const { setIsIncomingCall, setIsIncomingVideoCall, setUser,setIsAnswered,setIAmCalling } = useCallStore();

  useEffect(() => {
    if (!session?.user) return;

    const socketInstance = io({
      withCredentials: true,
      extraHeaders: {
        "Content-Type": "application/json",
      },
    });
    socketInstance.on("connect", () => {
      const userId = session.user.id;
      socketInstance.emit("joinChannel", { channel: userId });
      console.log(`Joined private channel: ${userId}`);
    });

    socketInstance.on("disconnect", () => {
      console.log("Socket disconnected");
    });
    socketInstance.on("disconnect", () => {
      console.log("Socket disconnected");
    });
    socketInstance.on("user-online", (data) => {
      updateUserStatus(data.userId, true);
    });
    socketInstance.on("user-offline", (data) => {
      updateUserStatus(data.userId, false);
    });
    socketInstance.on("call", (data) => {
      setIsIncomingCall(true);
      console.log(data);
      setUser(data);
    });
    socketInstance.on("end-call", () => {
      setIsIncomingCall(false);
      setIsIncomingVideoCall(false);
      setUser(undefined);
      setIsAnswered(false)
      setIAmCalling(false)
    });
    socketInstance.on("answer-call", () => {
      setIsAnswered(true)
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, [session]);

  return (
    <SocketIOContext.Provider
      value={{
        socket,
      }}
    >
      {children}
    </SocketIOContext.Provider>
  );
};

export const useSocketIO = (): SocketIOContextType => {
  const context = useContext(SocketIOContext);
  if (!context) {
    throw new Error("useSocketIO must be used within a SocketIOProvider");
  }
  return context;
};
