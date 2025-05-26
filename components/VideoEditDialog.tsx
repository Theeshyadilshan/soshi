"use client";
import { IoIosCloseCircle } from "react-icons/io";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { AnimatedError } from "./AnimatedError";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "./ui/button";
import { UploadCloudIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PiMagicWandFill } from "react-icons/pi";
import { useVideoUploadStore } from "@/store/useVideoStore";
import VideoUploadDialog from "./VideoUploadDialog";
import { updateVideo } from "@/actions/video";
import { useRouter } from "next/navigation";

const videoSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z
    .string()
    .refine((value) => value.trim() !== "" && value !== "<p><br></p>", {
      message: "Description is required",
    }),
});

type VideoFormData = z.infer<typeof videoSchema>;

interface VideoEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  thumbnail: string;
  videoId: string;
  thumbnailKey: string | null;
}

export default function VideoEditDialog({
  open,
  onOpenChange,
  title,
  description,
  thumbnail,
  videoId,
  thumbnailKey,
}: VideoEditDialogProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VideoFormData>({
    resolver: zodResolver(videoSchema),
    defaultValues: {
      title,
      description,
    },
  });
  const { updateVideoLoading } = useVideoUploadStore();
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(thumbnail);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [thumbnailError, setThumbnailError] = useState("");

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setThumbnailFile(file);
    if (thumbnailInputRef.current) {
      thumbnailInputRef.current.value = "";
    }
  };

  const clearThumbnail = () => {
    setThumbnailFile(null);
    setThumbnailUrl(null);
  };

  const onSubmit = async (data: VideoFormData) => {
    setThumbnailError("");
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    if (thumbnailFile) {
      formData.append("thumbnail", thumbnailFile);
    } else {
      setThumbnailError("Thumbnail is required");
      return;
    }
    const res = await updateVideo(videoId, formData);
    router.refresh();
    onOpenChange(false);
    // await updateVideo(videoId, formData);
  };

  const content = (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-2 my-3"
    >
      <div>
        <Controller
          name="title"
          control={control}
          render={({ field }) => (
            <Input
              placeholder="Title"
              value={field.value || ""} // Ensure controlled input
              onChange={field.onChange}
              onBlur={field.onBlur}
            />
          )}
        />
        <AnimatedError isVisible={!!errors.title}>
          {errors.title?.message}
        </AnimatedError>
      </div>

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

      <div className=" mt-3 relative w-full aspect-video">
        <iframe
          src={`https://iframe.mediadelivery.net/embed/407570/${videoId}?autoplay=true&loop=false&muted=false&preload=true&responsive=true`}
          loading="lazy"
          className="absolute top-0 left-0 w-full h-full border-none rounded-lg shadow-md"
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture:fullscreen; orientation-lock"
          allowFullScreen
        ></iframe>

        {/* <iframe
          width="100%"
          height="100%"
          src="https://www.youtube.com/embed/aRGdDy18qfY?si=Acyw15j4HYkvQa87"
          title="YouTube video player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        ></iframe> */}
      </div>

      <div className="mx-5 mt-3">
        {thumbnailFile || thumbnailUrl ? (
          <div className="mt-3 relative">
            <IoIosCloseCircle
              className="absolute -top-3 -right-3 text-red-500 cursor-pointer bg-white rounded-full"
              size={25}
              onClick={clearThumbnail}
            />
            <img
              src={
                thumbnailFile
                  ? URL.createObjectURL(thumbnailFile)
                  : thumbnailUrl ?? undefined
              }
              alt="Thumbnail preview"
              className="w-full h-[230px] object-cover rounded-lg"
            />
          </div>
        ) : (
          <div className="mt-3">
            <label
              htmlFor="thumbnail-upload"
              className="cursor-pointer border border-dashed border-slate-400 rounded-lg bg-slate-300 flex items-center justify-center w-full h-[230px] mb-2"
            >
              <UploadCloudIcon className="mr-2" />
              <h5 className="text-[10px]">Upload Thumbnail</h5>
            </label>
            <input
              id="thumbnail-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleThumbnailChange}
              ref={thumbnailInputRef}
            />
          </div>
        )}
        <AnimatedError isVisible={!!thumbnailError}>
          {thumbnailError}
        </AnimatedError>
      </div>

      <Button
        type="submit"
        className="mt-4 p-2 bg-black hover:bg-black/70 text-white"
        disabled={updateVideoLoading}
      >
        {updateVideoLoading && (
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
            Edit Video
          </DialogTitle>
          <DialogDescription />
          <div className="bg-black h-[1px] w-full" />
          {content}
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
