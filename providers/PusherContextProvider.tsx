"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import Pusher, { Channel, PresenceChannel } from "pusher-js";
import { useSession } from "next-auth/react";
import { useCheckOnlineStore } from "@/store/useCheckOnlineStore";

interface PusherContextType {
  channel: Channel | null;
  presenceChannel:PresenceChannel|null
}

const PusherContext = createContext<PusherContextType | undefined>(undefined);

export const PusherProvider = ({ children }: { children: React.ReactNode }) => {
  const [channel, setChannel] = useState<Channel | null>(null);
  const [presenceChannel, setPresenceChannel] = useState<PresenceChannel | null>(null);
  const { data: session } = useSession();
  const { updateUserStatus } = useCheckOnlineStore();

  useEffect(() => {
    const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY as string, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER as string,
    });
    if (session?.user) {
      const newChannel = pusher.subscribe(`channel-${session.user.id}`);
      setChannel(newChannel);

      const newPresenceChannel = pusher.subscribe(
        `presence-channel-${session.user.id}`
      ) as PresenceChannel;
      
      newPresenceChannel.bind("pusher:subscription_succeeded", (members: any) => {
        console.log("Subscription succeeded:", members);
      });
      newPresenceChannel.bind("pusher:member_added", (member: any) => {
        console.log(member);
        
        updateUserStatus(member.id, true);
      });

      newPresenceChannel.bind("pusher:member_removed", (member: any) => {
        console.log(member);
        
        updateUserStatus(member.id, false);
      });

      setPresenceChannel(presenceChannel)
    }

    return () => {
      if (channel) {
        channel.unbind_all();
        pusher.unsubscribe(channel.name);
      }
      if(presenceChannel){
        presenceChannel.unbind_all();
        pusher.unsubscribe(presenceChannel.name);
      }
    };
  }, [session]);

  return (
    <PusherContext.Provider
      value={{
        channel,
        presenceChannel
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
