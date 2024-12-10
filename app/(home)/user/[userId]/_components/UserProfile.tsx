"use client";
import PrimaryButton from "@/components/PrimaryButton";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import React from "react";

export default function UserProfile() {
  const session = useSession();
  const user = session.data?.user;
  const params = useParams();
  const userId = params.userId;
  const pathname = usePathname();
  const isActive = (link: string) => {
    return pathname === link ? "bg-[#F2EDED]" : "bg-[#FFF]";
  };

  return (
    <div>
      <div className="flex justify-center my-4">
        <div className="flex gap-3 ">
          <Image
            src={user?.image ?? "/assets/profile.png"}
            width={132}
            height={132}
            alt="profile"
            className="h-fit rounded-lg border-b-4 border-r-4 max-md:size-[118px] border-black"
          />
          <div className="text-center">
            <h2 className="font-[500]">{user?.name}</h2>
            <h4 className="text-sm text-[#3B3B3B] mb-2">@{user?.username}</h4>
            <div className="text-[13px] mb-2 flex gap-2">
              <div>
                <span className="font-[500]"> 1k </span>
                <span> Followers </span>
              </div>
              <div>
                <span className="font-[500]"> 300 </span>
                <span> Following</span>
              </div>
            </div>
            <Link href="/">
              <PrimaryButton className="h-[41px] w-[126px] max-md:h-[38px] max-md:w-[121px] text-sm font-normal">
                Edit Profile
              </PrimaryButton>
            </Link>
          </div>
        </div>
      </div>
      <div className="flex justify-center">
        <div className="flex border border-black bg-[#FCFCFC] rounded-md text-sm">
          <Link href={`/user/${userId}`}>
            <div
              className={`rounded-l-md py-2 w-[140px] max-md:w-[111px] text-center border-black border-r-[1px] ${isActive(
                `/user/${userId}`
              )}`}
            >
              Videos
            </div>
          </Link>
          <Link href={`/user/${userId}/shorts`}>
            <div
              className={`py-2 w-[140px] max-md:w-[111px] text-center border-black border-r-[1px] ${isActive(
                `/user/${userId}/shorts`
              )}`}
            >
              Shorts
            </div>
          </Link>

          <Link href={`/user/${userId}/posts`}>
            <div
              className={`rounded-r-md py-2 w-[140px] max-md:w-[111px] text-center ${isActive(
                `/user/${userId}/posts`
              )}`}
            >
              Posts
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
