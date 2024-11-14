import CommentIcon from "@/components/CommentIcon";
import DisLikeIcon from "@/components/DisLikeIcon";

import LikeIcon from "@/components/LikeIcon";
import ThreeDotsIcon from "@/components/ThreeDotsIcon";
import Image from "next/image";
import React from "react";
interface PostCardProps {
  name: string;
  username: string;
  description: string;
  image: string | null;
  profileImage: string | null;
}
export default function PostCard({
  profileImage,
  username,
  name,
  description,
  image,
}: PostCardProps) {
  return (
    <div
      className="p-4 rounded-lg"
      style={{ boxShadow: "0px 2px 50px 0px #A9DEF93D" }}
    >
      <div className="flex flex-col  items-start">
        <div className="flex gap-5">
          <Image
            src={profileImage || "/assets/profile.png"}
            alt=""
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
          {image && <img src={image} alt="post-img" className="mx-auto"/>}
        </div>
      </div>
      <div className="flex justify-end mt-4 gap-2">
        <LikeIcon />
        <DisLikeIcon />
        <CommentIcon />
        <ThreeDotsIcon />
      </div>
    </div>
  );
}
