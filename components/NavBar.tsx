import Image from "next/image";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";
import Logo from "@/public/assets/logo.png";
import { TextAlignLeftIcon, MagnifyingGlassIcon } from "@radix-ui/react-icons";
import NotificationIcon from "./NotificationIcon";
import ShortIcon from "./ShortIcon";
import ProfileIcon from "./ProfileIcon";
import {
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  Sheet,
} from "./ui/sheet";
import SideBarContent from "./SideBarContent";
import NavBarDrawerIcon from "./NavBarDrawerIcon";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import Link from "next/link";
import UploadIcon from "./UploadIcon";
import SearchIcon from "./SearchIcon";
import VideoUploadDialog from "./VideoUploadDialog";
import VideoIcon from "./VideoIcon";
import ShortUploadDialog from "./ShortUploadDialog";

export default async function NavBar() {
  const session = await getServerSession(authOptions);

  return (
    <nav className="bg-primary-blue h-[10svh] px-4 flex items-center fixed w-full z-20">
      <div className="flex items-center justify-between w-full">
        <div className="flex text-white items-center gap-3">
          <NavBarDrawerIcon />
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
          <Link href={"/"}>
            <Image
              src={Logo}
              alt="logo"
              width={142}
              height={34}
              className="max-md:hidden rounded-sm"
            />
          </Link>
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
        {!session?.user ? (
          <div>
            <Link
              href="/signin"
              className="bg-secondary font-medium md:px-7 md:py-3 py-2 px-5 rounded-md border-2 border-black"
            >
              Login
            </Link>
          </div>
        ) : (
          <div className="flex md:gap-9 gap-3">
            <div className="flex gap-2 items-center">
              <div className="max-md:hidden flex items-center gap-2">
                <ShortUploadDialog>
                  <ShortIcon />
                </ShortUploadDialog>
                <VideoUploadDialog>
                  <VideoIcon />
                </VideoUploadDialog>
              </div>
              <div className="md:hidden flex items-center gap-2">
                <SearchIcon />
                <UploadIcon />
              </div>
              <NotificationIcon />
            </div>

            <ProfileIcon />
          </div>
        )}
      </div>
    </nav>
  );
}
