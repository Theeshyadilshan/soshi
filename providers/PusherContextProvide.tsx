"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import Pusher, { Channel } from "pusher-js";
import { useSession } from "next-auth/react";

interface PusherContextType {
  channel: Channel | null;
}

const PusherContext = createContext<PusherContextType | undefined>(undefined);

export const PusherProvider = ({ children }: { children: React.ReactNode }) => {
  const [channel, setChannel] = useState<Channel | null>(null);
  const { data: session } = useSession();

  useEffect(() => {
    const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY as string, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER as string,
    });
    if (session?.user) {
      const newChannel = pusher.subscribe(`channel-${session.user.id}`);
      setChannel(newChannel);
    }

    return () => {
      if (channel) {
        channel.unbind_all();
        pusher.unsubscribe(channel.name);
      }
    };
  }, [session]);

  return (
    <PusherContext.Provider
      value={{
        channel,
      }}
    >
      {children}
    </PusherContext.Provider>
  );
};

export const usePusher = (): PusherContextType => {
  const context = useContext(PusherContext);
  if (!context) {
    throw new Error("usePusher must be used within a PusherProvider");
  }
  return context;
};
