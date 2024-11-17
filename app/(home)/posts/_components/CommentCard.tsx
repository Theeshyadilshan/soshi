import DisLikeIcon from "@/components/DisLikeIcon";
import LikeIcon from "@/components/LikeIcon";
import { formatDateFromNow } from "@/lib/utils";
import Image from "next/image";
import React from "react";
interface CommentCardProps {
  image: string | null;
  userName: string;
  comment: string;
  createdAt: Date;
}
export default function CommentCard({
  image,
  userName,
  comment,
  createdAt,
}: CommentCardProps) {
  return (
    <div className="mb-3 bg-white p-4  rounded-lg">
      <div className="flex gap-2 ">
        <Image
          src={image ?? "/assets/profile.png"}
          width={50}
          height={50}
          alt="profile"
          className="h-fit"
        />
        <div>
          <h3>{userName}</h3>
          <h5 className="text-sm">{comment}</h5>
        </div>
      </div>
      <div className="flex justify-between my-2">
        <div className="flex gap-1">
          <LikeIcon
            value={0}
            onClick={function (): void {
              throw new Error("Function not implemented.");
            }}
          />
          <DisLikeIcon
            value={0}
            onClick={function (): void {
              throw new Error("Function not implemented.");
            }}
          />
        </div>
        <h5 className="text-[10px] text-slate-600">{formatDateFromNow(createdAt)}</h5>
      </div>
    </div>
  );
}
