"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { useSession } from "next-auth/react";
import { useCheckOnlineStore } from "@/store/useCheckOnlineStore";
import { useCallStore } from "@/store/useCallStore";
import Peer, { PeerJSOption } from "peerjs";
import { getTurnServersSecure } from "@/actions/call";

interface SocketIOContextType {
  socket: Socket | null;
  peer: Peer | null;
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
  const {
    setIsIncomingCall,
    setIsIncomingVideoCall,
    setCall,
    incomingCall,
    setUser,
    setIsAnswered,
    setIAmCalling,
    stopAllStreams,
  } = useCallStore();
  const [peer, setPeer] = useState<Peer | null>(null);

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
    socketInstance.on("stress-alert", (data) => {
      console.log('stressed');
      
    });
    socketInstance.on("user-offline", (data) => {
      updateUserStatus(data.userId, false);
    });
    socketInstance.on("end-call", () => {
      stopAllStreams();
      setCall(null, null);
      setIAmCalling(false);
      setUser(undefined);
      setIsIncomingCall(null);
      setIsAnswered(false);
      incomingCall?.close();
    });
    socketInstance.on("answer-call", () => {
      setIsAnswered(true);
    });

    setSocket(socketInstance);

    // peer
    const initializePeer = async () => {
      const { data, success } = await getTurnServersSecure();

      const iceServers = [
        ...(success ? data : []),
      ];

      // const peerInstance =
      //   peer ??
      //   new Peer(session.user.id, {
      //     host: window.location.hostname,
      //     port: process.env.NEXT_PUBLIC_DEPLOYED === "true" ? 443 : 3000, // use 3000 for local dev, 443 for prod
      //     path: "/peerjs/myapp",
      //     secure: process.env.NEXT_PUBLIC_DEPLOYED === "true", // true for prod (wss), false for local dev
      //     config: {
      //       iceServers,
      //       iceTransportPolicy: "relay"
      //     },
      //   });

      const peerInstance =
      peer ??
      new Peer(session.user.id, {
        host: window.location.hostname,
        port: 3000,
        path: "/peerjs/myapp",
      });

      peerInstance?.on("open", (id: string) => {
        console.log("My Peer ID:", id);
      });
      peerInstance?.on("call", (call) => {
        console.log("Incoming call from:", call.peer);
        setIsIncomingCall(call);
        setUser(call.metadata.user);
      });
      setPeer(peerInstance);
    };
    initializePeer()
    return () => {
      socketInstance.disconnect();
      // peer?.destroy();
    };
  }, [session]);


  return (
    <SocketIOContext.Provider
      value={{
        socket,
        peer,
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
