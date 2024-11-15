import CommentIcon from "@/components/CommentIcon";
import DisLikeIcon from "@/components/DisLikeIcon";

import LikeIcon from "@/components/LikeIcon";
import ThreeDotsIcon from "@/components/ThreeDotsIcon";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Prisma } from "@prisma/client";
import Image from "next/image";
import React from "react";
interface PostCardProps {
  name: string;
  username: string;
  description: string;
  image: string | null;
  profileImage: string | null;
  likes:Prisma.PostLikeGetPayload<{}>[]
  disLikes:Prisma.PostDisLikeGetPayload<{}>[]
}
export default function PostCard({
  profileImage,
  username,
  name,
  description,
  image,
  likes,
  disLikes
}: PostCardProps) {
  return (
    <div
      className="p-4 rounded-lg mb-5"
      style={{ boxShadow: "0px 2px 50px 0px #A9DEF93D" }}
    >
      <div className="flex flex-col  items-start">
        <div className="flex gap-5">
          <Image
            src={profileImage || "/assets/profile.png"}
            alt="profile"
            width={50}
            height={45}
          />
          <div>
            <h2>{name}</h2>
            <h4 className="text-sm text-slate-400 ">@{username}</h4>
          </div>
        </div>
        <div className="md:ml-16">
          <h3 className="text-[15px] my-3">{description}</h3>
          {image && <Image src={image} alt="post-img" className="mx-auto object-scale-down max-h-[600px]" width={800} height={450} />}
        </div>
      </div>
      <div className="flex justify-end mt-4 gap-2">
        <LikeIcon value={likes.length}/>
        <DisLikeIcon value={disLikes.length}/>
        <CommentIcon />
        <DropdownMenu>
          <DropdownMenuTrigger>
            <ThreeDotsIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem className="text-red-500">⊘ Block</DropdownMenuItem>
            <DropdownMenuItem>✎ Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-red-500">🗑 Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
