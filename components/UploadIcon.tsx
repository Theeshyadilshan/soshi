"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  UploadIcon as UploadRadixIcon,
  VideoIcon,
} from "@radix-ui/react-icons";
import { SiYoutubeshorts } from "react-icons/si";
import VideoUploadDialog from "./VideoUploadDialog";
import ShortUploadDialog from "./ShortUploadDialog";

export default function UploadIcon() {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <div>
      <div
        className="max-md:size-[32px] size-[50px] bg-secondary flex items-center justify-center rounded-lg cursor-pointer"
        onClick={toggleDropdown}
      >
        <UploadRadixIcon className="size-5" />
      </div>

      {isDropdownOpen && (
        <motion.div
          className="absolute mt-2 bg-white border border-gray-300 rounded-md shadow-lg"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.3 }}
        >
          <ShortUploadDialog>
            <div className="flex items-center gap-2 p-2 cursor-pointer">
              <div className="p-1 rounded-sm bg-[#A9DEF9]">
                <SiYoutubeshorts/>
              </div>
              <h5 className="text-sm">Short</h5>
            </div>
          </ShortUploadDialog>
          <VideoUploadDialog>
            <div className="flex items-center gap-2 p-2 cursor-pointer">
              <div className="p-1 rounded-sm bg-[#A9DEF9]">
                <VideoIcon />
              </div>
              <h5 className="text-sm">Video</h5>
            </div>
          </VideoUploadDialog>
        </motion.div>
      )}
    </div>
  );
}
