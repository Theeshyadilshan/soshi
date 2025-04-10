"use client";
import DisLikeIcon from "@/components/DisLikeIcon";
import LikeIcon from "@/components/LikeIcon";
import { formatDateFromNow } from "@/lib/utils";
import Image from "next/image";
import React from "react";

interface VideoDetailsProps {
  title: string;
  userName: string;
  views: number;
  createdAt: Date;
  profileImage: string;
}

export default function VideoDetails({
  title,
  userName,
  views,
  createdAt,
  profileImage,
}: VideoDetailsProps) {
  return (
    <div className="flex justify-between items-center mx-3">
      <div className="flex gap-2 mt-5">
        <Image
          src={profileImage}
          width={50}
          height={50}
          alt="profile"
          className="h-fit"
        />
        <div>
          <h2>{title}</h2>
          <h4 className="text-[10px] text-slate-500">{userName}</h4>
          <h4 className="text-[10px] text-slate-500">
            {views} views . {formatDateFromNow(createdAt)}
          </h4>
        </div>
      </div>
      <div className="flex gap-2 mt-2">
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
    </div>
  );
}
