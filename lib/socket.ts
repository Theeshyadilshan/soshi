import { io, Socket } from "socket.io-client";
import { cookies } from "next/headers";

let socket: Socket | null = null;

export const connectSocketWithSession = async (): Promise<Socket> => {
  if (socket) {
    console.log("Disconnecting old socket to ensure fresh connection...");
    socket.disconnect();
  }

  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("next-auth.session-token")?.value;

  if (!sessionToken) {
    console.log("No session or token found");
    throw new Error("No session or token found");
  }

  socket = io(process.env.BASE_URL!, {
    auth: {
      token: sessionToken,
    },
    rejectUnauthorized: false,
  });

  return new Promise((resolve, reject) => {
    socket!.on("connect", () => {
      console.log("Socket connected with token!");
      resolve(socket!);
    });

    socket!.on("connect_error", (err) => {
      console.error("Socket connection error:", err);
      reject(err);
    });

    socket!.on("error", (err) => {
      console.error("Socket error:", err);
      reject(err);
    });
  });
};

