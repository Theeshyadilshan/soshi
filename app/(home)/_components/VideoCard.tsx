"use client";
import { useState, useRef, useEffect, forwardRef } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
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
import VideoEditDialog from "@/components/VideoEditDialog";
import { formatDateFromNow } from "@/lib/utils";
import { useVideoUploadStore } from "@/store/useVideoStore";
import ThreeDotsIcon from "@/components/ThreeDotsIcon";
import { MdDeleteOutline } from "react-icons/md";
import { Play } from "lucide-react";

type VideoCardProps = {
  id: string;
  title: string;
  name: string;
  views: number;
  createdAt: Date;
  thumbnail: string;
  profile: string;
  description: string;
  thumbnailKey: string | null;
  isSearched?: boolean;
};

const VideoCard = forwardRef<HTMLAnchorElement, VideoCardProps>(
  (
    {
      id,
      title,
      name,
      views,
      createdAt,
      profile,
      thumbnail,
      description,
      thumbnailKey,
      isSearched = false,
    },
    ref
  ) => {
    const timeAgo = formatDateFromNow(createdAt);
    const [open, setOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { deleteVideo } = useVideoUploadStore();
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          menuRef.current &&
          !menuRef.current.contains(event.target as Node)
        ) {
          setIsMenuOpen(false);
        }
      };
      if (typeof window !== "undefined")
        document.addEventListener("mousedown", handleClickOutside);
      return () => {
        if (typeof window !== "undefined")
          document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);

    return (
      <div className="mx-auto w-full">
        <Link href={`/video/${id}`} ref={ref} className="group block">
          <div className="relative overflow-hidden rounded-lg bg-black shadow-xl transition-all duration-300 group-hover:shadow-2xl group-hover:-translate-y-2">
            <div className="relative aspect-video overflow-hidden">
              <Image
                src={thumbnail}
                width={336}
                height={200}
                alt="video"
                className="w-full h-full object-cover transition-all duration-700 group-hover:scale-125"
              />

              {/* Dark overlay on hover */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              {/* Play button with ripple effect */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  {/* Main play button */}
                  <div className="relative bg-primary-blue hover:bg-primary-hover-blue rounded-full p-4 transform scale-0 group-hover:scale-100 transition-all duration-300 shadow-lg">
                    <Play className="w-6 h-6 text-white fill-white" />
                  </div>
                </div>
              </div>

              {/* Bottom gradient */}
              <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black/80 to-transparent" />

              {/* Video info */}
              
            </div>

            {/* Glow effect */}
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-lg opacity-0 group-hover:opacity-20 blur-lg transition-opacity duration-500 -z-10" />
          </div>
        </Link>
        <div className="flex justify-between">
          <Link href={`/video/${id}`}>
            <div className="flex gap-2 mt-2">
              <Image
                src={profile}
                className="w-[45px] h-[49px] object-scale-down cursor-pointer"
                width={45}
                height={49}
                alt="profile"
              />
              <div>
                <h5 className="text-sm font-medium line-clamp-2">{title}</h5>
                <h6 className="text-[10px] text-slate-500 leading-3.5">
                  {name}
                </h6>
                <h6 className="text-[10px] text-slate-500 leading-3.5">
                  <span>{views.toLocaleString()} views · </span>
                  <span>{timeAgo}</span>
                </h6>
              </div>
            </div>
          </Link>
          <div className="ml-auto mt-3 mr-2 relative">
            {/* Toggleable menu */}
            {/* <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-0.5"
            >
              <ThreeDotsIcon />
            </button> */}
            {isMenuOpen && (
              <motion.div
                ref={menuRef}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute right-0 mt-2 w-32 bg-white shadow-lg rounded-md p-2 z-[10]"
              >
                <button
                  onClick={() => {
                    setOpen(true);
                    setIsMenuOpen(false); // Close menu
                  }}
                  className="w-full text-left px-2 py-1 hover:bg-gray-100 flex items-center gap-1"
                >
                  ✎ Edit
                </button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button className="w-full flex gap-1 items-center text-left text-red-500 px-2 py-1 hover:bg-gray-100">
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
                        delete your video and remove your data from our servers.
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
            )}
            {open && (
              <VideoEditDialog
                open={open}
                onOpenChange={(open) => {
                  setOpen(open);
                  if (!open) setIsMenuOpen(false);
                }}
                title={title}
                description={description}
                thumbnail={thumbnail}
                videoId={id}
                thumbnailKey={thumbnailKey}
              />
            )}
          </div>
        </div>
      </div>
    );
  }
);

VideoCard.displayName = "VideoCard";
export default VideoCard;
