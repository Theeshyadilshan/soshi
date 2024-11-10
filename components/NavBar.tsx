"use client";
import Image from "next/image";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import Logo from "@/public/assets/logo.png";
import { TextAlignLeftIcon, MagnifyingGlassIcon } from "@radix-ui/react-icons";
import NotificationIcon from "./NotificationIcon";
import ShortIcon from "./ShortIcon";
import VideoIcon from "./VideoIcon";
import ProfileIcon from "./ProfileIcon";
import { useSidebarStore } from "@/store/useSideBarStore";
import {
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  Sheet,
} from "./ui/sheet";
import SideBarContent from "./SideBarContent";

export default function NavBar() {
  const { toggleSidebar } = useSidebarStore();

  return (
    <nav className="bg-primary p-6 fixed w-full">
      <div className="flex items-center justify-between">
        <div className="flex text-white items-center gap-3">
          <TextAlignLeftIcon
            className="size-10 cursor-pointer max-md:hidden"
            style={{ stroke: "white", strokeWidth: 1 }}
            onClick={toggleSidebar}
          />
          <Sheet>
            <SheetTrigger>
              <TextAlignLeftIcon
                className="size-10 cursor-pointer md:hidden"
                style={{ stroke: "white", strokeWidth: 1 }}
              />
            </SheetTrigger>
            <SheetContent side={"left"}>
              <SheetHeader>
              <VisuallyHidden.Root>
                <SheetTitle></SheetTitle>
                <SheetDescription></SheetDescription>
                </VisuallyHidden.Root>
                <SideBarContent />
              </SheetHeader>
            </SheetContent>
          </Sheet>

          <Image src={Logo} alt="logo" width={142} height={34} className="max-md:hidden"/>
        </div>
        <div className="max-md:hidden md:w-[250px] lg:w-[387px] bg-white flex items-center py-3 px-4 rounded-lg gap-2 border-b-[6px] border-r-[6px] border-t-2 border-l-2 border-black">
          <MagnifyingGlassIcon
            className="size-6 cursor-pointer text-[#B2B2B2]"
            style={{ stroke: "#B2B2B2", strokeWidth: 0.3 }}
          />
          <input
            type="text"
            className="outline-none w-full"
            placeholder="Search"
          />
        </div>
        <div className="flex md:gap-9 gap-3">
          <div className="flex gap-2">
            <NotificationIcon />
            <ShortIcon />
            <VideoIcon />
          </div>
          <ProfileIcon />
        </div>
      </div>
    </nav>
  );
}
