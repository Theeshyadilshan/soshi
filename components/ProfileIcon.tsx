"use server";
import React from "react";
import Image from "next/image";
import Profile from "@/public/assets/profile.png";
import { FaUser } from "react-icons/fa";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import Link from "next/link";
import LogoutButton from "./LogoutButton";
import DynamicImage from "./DynamicImage";

export default async function ProfileIcon() {
  const session = await getServerSession(authOptions);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <div className="max-md:size-[40px] size-[50px] bg-secondary flex items-center justify-center rounded-lg cursor-pointer border-b-4 border-r-4 border-black">
          <Image
            src={session?.user?.image ?? Profile}
            alt="logo"
            width={50}
            height={50}
          />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="mr-2">
        <DropdownMenuLabel>My Account</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Link href={`/user/${session?.user.id}`}>
            <div className="flex items-center gap-2">
              <div className="p-1 rounded-sm bg-[#A9DEF9]">
                <FaUser />
              </div>
              <h4>{session?.user?.name}</h4>
            </div>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem>
          <LogoutButton />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
