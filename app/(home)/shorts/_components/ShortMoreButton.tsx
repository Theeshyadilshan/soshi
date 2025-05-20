"use client";
import { BsThreeDots } from "react-icons/bs";
import { motion, AnimatePresence } from "framer-motion";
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
import { useEffect, useRef, useState } from "react";
import ShortUpdateDialog from "./ShortUpdateDialog";
import { useShortUploadStore } from "@/store/useShortStore";
import { useRouter } from "next/navigation";

export default function ShortMoreButton({
  description,
  videoId,
  renderEdit,
  isSearched = false,
}: {
  description: string;
  videoId: string;
  renderEdit: boolean;
  isSearched?: boolean;
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  const { deleteshort } = useShortUploadStore();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleToggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent event bubbling
    setIsMenuOpen((prev) => !prev);
  };
  const router = useRouter();

  return (
    <div>
      <div
        ref={buttonRef}
        className="border border-black rounded-md cursor-pointer max-[450px]:border-white relative"
        onClick={handleToggleMenu}
      >
        <div className="flex items-center justify-center m-3">
          <BsThreeDots size={25} />
        </div>
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 mt-2 w-32 bg-white shadow-lg rounded-md p-2 z-[10]"
            >
              {renderEdit && (
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // Prevent toggle from firing
                    setOpen(true);
                    setIsMenuOpen(false); // Close menu
                  }}
                  className="w-full text-left px-2 py-1 hover:bg-gray-100 flex items-center gap-1"
                >
                  ✎ Edit
                </button>
              )}
              <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <AlertDialogTrigger asChild>
                  <button
                    className="w-full flex gap-1 items-center text-left text-red-500 px-2 py-1 hover:bg-gray-100"
                    onClick={(e) => e.stopPropagation()} // Prevent toggle from firing
                  >
                    <MdDeleteOutline size={20} /> Delete
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Are you absolutely sure?
                    </AlertDialogTitle>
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
                        await deleteshort(videoId);
                        if (isSearched) {
                          router.replace("/");
                        }
                      }}
                    >
                      Continue
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </motion.div>
          )}
        </AnimatePresence>
        {open && (
          <ShortUpdateDialog
            open={open}
            onOpenChange={(open) => {
              setOpen(open);
              if (!open) setIsMenuOpen(false);
            }}
            description={description}
            videoId={videoId}
            isSearched={isSearched}
          />
        )}
      </div>
    </div>
  );
}
