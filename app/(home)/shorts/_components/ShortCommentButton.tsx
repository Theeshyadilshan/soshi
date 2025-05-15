"use client";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { MdInsertComment } from "react-icons/md";
import CommentsSection from "./CommentSection";
import { useState } from "react";

export default function ShortCommentButton({ videoId }: { videoId: string }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen}>
      <DrawerTrigger asChild>
        <div className="border border-black rounded-md cursor-pointer max-[450px]:border-white">
          <div className="flex items-center justify-center m-3">
            <MdInsertComment size={25} />
          </div>
        </div>
      </DrawerTrigger>
      <DrawerContent className="h-[80vh] px-5 max-sm:px-2">
        <DrawerTitle />
        {isOpen && <CommentsSection videoId={videoId} />}
      </DrawerContent>
    </Drawer>
  );
}
