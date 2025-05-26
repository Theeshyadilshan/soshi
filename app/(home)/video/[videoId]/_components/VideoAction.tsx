"use client";
import { motion } from "framer-motion";
import { useVideoUploadStore } from "@/store/useVideoStore";
import React, { useEffect, useRef, useState } from "react";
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
import { MdDeleteOutline } from "react-icons/md";
import VideoEditDialog from "@/components/VideoEditDialog";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { BsThreeDotsVertical } from "react-icons/bs";

export default function VideoAction({
  videoId,
  title,
  description,
  thumbnail,
  thumbnailKey,
  ownerId,
}: {
  videoId: string;
  title: string;
  description: string;
  thumbnail: string;
  ownerId: number;
  thumbnailKey: string | null;
}) {
  const router = useRouter();

  const { deleteVideo } = useVideoUploadStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const session = useSession();
  const user = session.data?.user;
  const isAdmin = user?.isAdmin;
  const isOwner = Number(user?.id) === ownerId;

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="flex justify-end">
      <div
        className="p-1 border border-black rounded-md relative"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      >
        <BsThreeDotsVertical />
      </div>

      {isMenuOpen && (
        <motion.div
          ref={menuRef}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="absolute mt-2 w-32 bg-white shadow-lg rounded-md p-2 z-[10]"
        >
          {isOwner && (
            <button
              onClick={() => {
                setOpen(true);
                setIsMenuOpen(false); // Close menu
              }}
              className="w-full text-left px-2 py-1 hover:bg-gray-100 flex items-center gap-1"
            >
              ✎ Edit
            </button>
          )}
          <button 
            onClick={() => {
              setIsDeleteDialogOpen(true);
              setIsMenuOpen(false); // Close menu
            }}
            className="w-full flex gap-1 items-center text-left text-red-500 px-2 py-1 hover:bg-gray-100"
          >
            <MdDeleteOutline size={20} /> Delete
          </button>
        </motion.div>
      )}

      {/* Move AlertDialog outside the conditional menu */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete
              your video and remove your data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-500"
              onClick={async () => {
                await deleteVideo(videoId);
                router.replace("/");
              }}
            >
              Continue
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
          videoId={videoId}
          thumbnailKey={thumbnailKey}
        />
      )}
    </div>
  );
}