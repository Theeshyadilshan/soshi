import { getServerSession } from "next-auth";
import { pusher } from "@/lib/pusher";
import { NextResponse } from "next/server";
import { authOptions } from "../../auth/[...nextauth]/route";

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const requestData = await request.formData();
  const socketId = requestData.get('socket_id') as string;
  const channel = requestData.get('channel_name') as string;
  

  const user = {
    id: session.user.id,
    name: session.user.name,
  };

  const auth = pusher.authorizeChannel(socketId, channel, {
    user_id: user.id,
    user_info: {
      name: user.name,
    },
  });

  return NextResponse.json(auth);
}
