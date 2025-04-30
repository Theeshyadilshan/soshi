import ThreeDotsIcon from "@/components/ThreeDotsIcon";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDateFromNow } from "@/lib/utils";
import { useVideoUploadStore } from "@/store/useVideoStore";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import React, { forwardRef } from "react";
import { MdDeleteOutline } from "react-icons/md";

type VideoCardProps = {
  id: string;
  title: string;
  name: string;
  views: number;
  createdAt: Date;
  thumbnail: string;
  profile: string;
};

const VideoCard = forwardRef<HTMLAnchorElement, VideoCardProps>(
  ({ id, title, name, views, createdAt, profile, thumbnail }, ref) => {
    const timeAgo = formatDateFromNow(createdAt);

    const { deleteVideo } = useVideoUploadStore();

    return (
      <Link ref={ref} className="mx-auto w-full" href={`/video/${id}`}>
        <Image
          src={thumbnail}
          width={336}
          height={200}
          alt="video"
          className="rounded-sm aspect-video cursor-pointer mx-auto w-[300px] h-[180px] object-cover"
        />
        <div className="flex justify-between">
          <div className="flex gap-2 mt-2">
            <Image
              src={profile}
              className="w-[45px] h-[49px] object-scale-down cursor-pointer"
              width={45}
              height={49}
              alt="profile"
            />
            <div>
              <h5 className="text-base font-medium line-clamp-2">{title}</h5>
              <h6 className="text-[10px] text-slate-500">{name}</h6>
              <h6 className="text-[10px] text-slate-500">
                <span>{views.toLocaleString()} views · </span>
                <span>{timeAgo}</span>
              </h6>
            </div>
          </div>
          <div
            className="ml-auto mt-3 mr-2"
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.preventDefault()}
          >
            <DropdownMenu>
              <DropdownMenuTrigger>
                <ThreeDotsIcon className="p-0.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <DropdownMenuItem>✎ Edit</DropdownMenuItem>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button className="w-full flex gap-1 items-center text-left text-red-500 px-2 py-1">
                        <MdDeleteOutline size={20} /> Delete
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>
                          Are you absolutely sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently
                          delete your video and remove your data from our
                          servers.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-red-600 hover:bg-red-500"
                          onClick={() => deleteVideo(id)}
                        >
                          Continue
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </motion.div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </Link>
    );
  }
);

VideoCard.displayName = "VideoCard";
export default VideoCard;
