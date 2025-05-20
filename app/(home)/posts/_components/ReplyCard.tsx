import ThreeDotsIcon from "@/components/ThreeDotsIcon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDateFromNow, PROFILE_IMG } from "@/lib/utils";
import { useSession } from "next-auth/react";
import Image from "next/image";
import React from "react";

interface ReplyCardProps {
  image: string | null;
  userName: string;
  reply: string;
  createdAt: Date;
  replyId: number;
  deleteReply: (replyId: number) => void;
  repliedUserId: number;
}
export default function ReplyCard({
  image,
  createdAt,
  reply,
  replyId,
  userName,
  deleteReply,
  repliedUserId,
}: ReplyCardProps) {
  const session = useSession();
  const user = session.data?.user;
  return (
    <div className="mb-3 bg-white py-4  rounded-lg ">
      <div className="flex justify-between items-start">
        <div className="flex gap-2">
          <Image
            src={image ?? PROFILE_IMG}
            width={50}
            height={50}
            alt="profile"
            className="h-fit"
          />
          <div>
            <h3>{userName}</h3>
            <h5 className="text-sm">{reply}</h5>
          </div>
        </div>
        <div className="flex flex-col items-end">
          {Number(user?.id) === repliedUserId ||
            (user?.isAdmin && (
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <ThreeDotsIcon />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    onClick={() => deleteReply(replyId)}
                    className="text-red-500"
                  >
                    🗑 Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ))}
          <h5 className="text-[10px] text-slate-600 mt-2 whitespace-nowrap">
            {formatDateFromNow(createdAt)}
          </h5>
        </div>
      </div>
    </div>
  );
}
