"use client";
import { IoIosCloseCircle, IoMdPause, IoMdPlay } from "react-icons/io";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { UploadCloudIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSocketIO } from "@/providers/SocketContextProvider";
import { useShortUploadStore } from "@/store/useShortStore";
import { AnimatedError } from "@/components/AnimatedError";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const shortSchema = z.object({
  description: z.string().refine(
    (value) => {
      const cleanContent = value.trim();
      return cleanContent !== "" && cleanContent !== "<p><br></p>";
    },
    {
      message: "Description is required",
    }
  ),
});

type ShortFormData = z.infer<typeof shortSchema>;

interface VideoEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  description: string;
  videoId: string;
}

export default function VideoEditDialog({
  open,
  onOpenChange,
  description,
  videoId,
}: VideoEditDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ShortFormData>({
    resolver: zodResolver(shortSchema),
    defaultValues: {
      description,
    },
  });

  const { updateshort, updateshortLoading } = useShortUploadStore();

  const onSubmit = async (data: ShortFormData) => {
    const formData = new FormData();
    formData.append("description", data.description);
    await updateshort(videoId, formData);
  };

  const content = (
    <div>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-2 my-3"
      >
        <div>
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <ReactQuill
                theme="snow"
                className="h-24 inline-block w-full"
                placeholder="Description"
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <AnimatedError isVisible={!!errors.description}>
            {errors.description?.message}
          </AnimatedError>
        </div>
        <Button
          type="submit"
          className="mt-4 p-2 bg-black hover:bg-black/70 text-white"
          disabled={updateshortLoading}
        >
          {updateshortLoading && (
            <svg
              className="size-5 animate-spin text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              ></path>
            </svg>
          )}
          Update
        </Button>
      </form>
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-labelledby="dialog-title"
        aria-describedby="dialog-description"
        className="max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="text-[24px] font-bold">
            Upload Short
          </DialogTitle>
          <DialogDescription />
          <div className="bg-black h-[1px] w-full" />
          {content}
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
