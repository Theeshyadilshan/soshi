"use client";
import DisLikeIcon from "@/components/DisLikeIcon";
import LikeIcon from "@/components/LikeIcon";
import PrimaryButton from "@/components/PrimaryButton";
import Image from "next/image";
import React from "react";

export default function VideoDetails() {
  return (
    <div className="flex justify-between items-center mx-3">
      <div className="flex gap-2 mt-5">
        <Image
          src={"/assets/profile.png"}
          width={50}
          height={50}
          alt="profile"
          className="h-fit"
        />
        <div>
          <h2>How to make ui Design </h2>
          <h4 className="text-[10px] text-slate-500">Chamindu</h4>
          <h4 className="text-[10px] text-slate-500">
            294k views . 2 Months ago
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
