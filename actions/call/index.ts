"use server";

import { pusher } from "@/lib/pusher";

interface Caller {
  id: number;
  name: string;
  username: string;
  email: string;
  image: string | null;
}

export const startCall = async (
  type: string,
  receiverId: number,
  caller:Caller|undefined
) => {
  await pusher.trigger(`channel-${receiverId}`, "new-call", {type,caller});
};
export const endCall = async (receiverId:number | undefined) => {
  await pusher.trigger(`channel-${receiverId}`, "end-call", {});

};
