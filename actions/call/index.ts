"use server";

import { pusher } from "@/lib/pusher";
import axios from "axios";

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
  caller: Caller | undefined
) => {
  await pusher.trigger(`channel-${receiverId}`, "new-call", { type, caller });
};
export const endCall = async (receiverId: number | undefined) => {
  await pusher.trigger(`channel-${receiverId}`, "end-call", {});
};

export async function getTurnServersSecure() {
  try {
    const apiKey = process.env.METERED_API_KEY;

    if (!apiKey) {
      throw new Error("METERED_API_KEY environment variable is not set");
    }

    const response = await axios.get(
      `https://soshi.metered.live/api/v1/turn/credentials?apiKey=${apiKey}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return { data: response.data, success: true };
  } catch (error) {
    return { data: null, success: false };
  }
}
