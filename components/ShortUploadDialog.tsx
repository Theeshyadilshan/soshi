"use client";
import { IoIosCloseCircle, IoMdPause, IoMdPlay } from "react-icons/io";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { AnimatedError } from "./AnimatedError";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "./ui/button";
import { UploadCloudIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSocketIO } from "@/providers/SocketContextProvider";
import { useShortUploadStore } from "@/store/useShortStore";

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

export default function ShortUploadDialog({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ShortFormData>({
    resolver: zodResolver(shortSchema),
  });

  const {
    videoFile,
    videoUrl,
    thumbnailFile,
    thumbnailUrl,
    processingLoading,
    uploadStatus,
    setVideoFile,
    setThumbnailFile,
    clearVideo,
    clearThumbnail,
    upload,
    getProcessingVideoDetails,
    resetVideoProcessing,
    videoDataLoading,
    videoTitle,
    setVideoTitle,
  } = useShortUploadStore();
  const [open, setOpen] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const togglePlayPause = () => {
    const video = videoRef.current;
    if (video) {
      if (video.paused) {
        video.play();
        setIsPlaying(true);
      } else {
        video.pause();
        setIsPlaying(false);
      }
    }
  };

  const [isGeneratingThumbnail, setIsGeneratingThumbnail] = useState(false);

  const generateThumbnail = (videoFile: File): Promise<File | null> => {
  return new Promise((resolve) => {
    if (!videoFile) {
      resolve(null);
      return;
    }

    const video = document.createElement("video");
    video.src = URL.createObjectURL(videoFile);
    video.crossOrigin = "anonymous";
    video.preload = "metadata";

    video.onloadedmetadata = () => {
      video.currentTime = Math.min(1.5, video.duration - 0.1);
    };

    video.onseeked = () => {
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              const thumbnail = new File([blob], "thumbnail.png", {
                type: "image/png",
              });
              resolve(thumbnail);
            } else {
              resolve(null);
            }
          },
          "image/png",
          1.0
        );
      } else {
        resolve(null);
      }
    };

    video.onerror = () => {
      console.error("Error loading video");
      resolve(null);
    };
  });
};


  const { socket } = useSocketIO();

  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files ? e.target.files[0] : null;
    setVideoFile(file);
    if (videoInputRef.current) {
      videoInputRef.current.value = "";
    }
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files ? e.target.files[0] : null;
    setThumbnailFile(file);
    if (thumbnailInputRef.current) {
      thumbnailInputRef.current.value = "";
    }
  };

  const onSubmit = async (data: ShortFormData) => {
    const formData = new FormData();
    formData.append("description", data.description);
    if (videoFile) {
      formData.append("file", videoFile);
      const thumbnail=await generateThumbnail(videoFile)
      if (thumbnail) {
      formData.append("thumbnail", thumbnail);
    }
    }
    await upload(formData);
  };

  useEffect(() => {
    if (socket)
      socket.on("video-process", (data: any) => {
        resetVideoProcessing();
        reset();
      });
  }, [socket]);

  useEffect(() => {
    getProcessingVideoDetails();
  }, []);

  let content;

  if (videoDataLoading) {
    content = <span>loading</span>;
  } else if (processingLoading) {
    content = (
      <div>
        <h2 className="text-lg font-bold my-2 ml-1">{videoTitle}</h2>
        <div className="relative">
          <div>
            <img
              src={thumbnailUrl!}
              alt="Thumbnail preview"
              className="w-full h-[230px] object-cover rounded-lg"
            />
          </div>
          <div className="absolute inset-0 flex items-center justify-center bg-gray-800/30 rounded-lg">
            <span className="text-white text-lg font-semibold">
              Processing...
            </span>
          </div>
        </div>
      </div>
    );
  } else {
    content = (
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

          <div className="mx-5 mt-3">
            {videoFile && videoUrl ? (
              <div
                className="mt-3 relative w-[230px] h-[300px] bg-black flex items-center mx-auto cursor-pointer"
                onClick={togglePlayPause}
              >
                <IoIosCloseCircle
                  className="absolute -top-3 -right-3 text-red-500 cursor-pointer bg-white rounded-full"
                  size={25}
                  onClick={clearVideo}
                />
                <video
                  ref={videoRef}
                  width="100%"
                  key={videoUrl}
                  onEnded={() => setIsPlaying(false)}
                >
                  <source src={videoUrl} type={videoFile.type} />
                  Your browser does not support the video tag.
                </video>
                <div className="absolute inset-0 flex items-center justify-center text-white z-10 pointer-events-none">
                  {isPlaying ? (
                    <IoMdPause size={40} className="opacity-70" />
                  ) : (
                    <IoMdPlay size={40} className="opacity-70" />
                  )}
                </div>
              </div>
            ) : (
              <label
                id="video"
                className="cursor-pointer border border-dashed border-slate-400 rounded-lg bg-slate-300 flex items-center mb-2 justify-center w-[230px] h-[300px] mx-auto"
              >
                <UploadCloudIcon className="mr-2" />
                <h5 className="text-[10px]">Upload Short</h5>
                <input
                  id="video"
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={handleVideoChange}
                  ref={videoInputRef}
                />
              </label>
            )}
          </div>
          <Button
            type="submit"
            className="mt-4 p-2 bg-black hover:bg-black/70 text-white"
            disabled={processingLoading}
          >
            {processingLoading ? "Uploading..." : "Upload"}
          </Button>

          {uploadStatus && (
            <p className="mt-2 text-center text-red-500">{uploadStatus}</p>
          )}
        </form>
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger>{children}</DialogTrigger>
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
