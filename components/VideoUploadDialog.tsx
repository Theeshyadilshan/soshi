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
import { useVideoUploadStore } from "@/store/useVideoStore";
import { useSocketIO } from "@/providers/SocketContextProvider";
import { PiMagicWandFill } from "react-icons/pi";

const videoSchema = z.object({
  title: z.string().min(1, "Title is required"),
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

type VideoFormData = z.infer<typeof videoSchema>;

export default function VideoUploadDialog({
  children,
}: {
  children: React.ReactNode;
}) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VideoFormData>({
    resolver: zodResolver(videoSchema),
  });
  const [thumbnailError, setThumbnailError] = useState("");
  const [videoError, setVideoError] = useState("");

  const {} = useVideoUploadStore();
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
  } = useVideoUploadStore();
  const [open, setOpen] = useState(false);

  const [isGeneratingThumbnail, setIsGeneratingThumbnail] = useState(false);

  const generateThumbnail = () => {
    if (!videoFile) return;

    setIsGeneratingThumbnail(true);

    const video = document.createElement("video");
    video.src = URL.createObjectURL(videoFile);
    video.crossOrigin = "anonymous";
    video.preload = "metadata";

    video.onloadedmetadata = () => {
      // Make sure the video duration is more than 1 second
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
              setThumbnailFile(thumbnail);
            }
            setIsGeneratingThumbnail(false);
          },
          "image/png",
          1.0
        );
      } else {
        setIsGeneratingThumbnail(false);
      }
    };

    video.onerror = () => {
      console.error("Error loading video");
      setIsGeneratingThumbnail(false);
    };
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

  const onSubmit = async (data: VideoFormData) => {
    const errors: { video?: string; thumbnail?: string } = {};

    // Validate video
    if (!videoFile) {
      errors.video = "Video is required";
    }

    // Validate thumbnail
    if (!thumbnailFile) {
      errors.thumbnail = "Thumbnail is required";
    }

    // If there are any errors, show them and stop
    if (errors.video || errors.thumbnail) {
      setVideoError(errors.video || "");
      setThumbnailError(errors.thumbnail || "");
      return;
    }

    // Clear any previous errors
    setVideoError("");
    setThumbnailError("");

    // Prepare the form data
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("file", videoFile!);
    formData.append("thumbnail", thumbnailFile!);

    // Save title (optional, depends on your UX)
    setVideoTitle(data.title);

    await upload(formData);
    reset();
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
            <Input placeholder="Title" {...control.register("title")} />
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

          <div className="mx-5 mt-3">
            {videoFile && videoUrl ? (
              <div className="mt-3 relative">
                <IoIosCloseCircle
                  className="absolute -top-3 -right-3 text-red-500 cursor-pointer bg-white rounded-full"
                  size={25}
                  onClick={clearVideo}
                />
                <video width="100%" controls key={videoUrl}>
                  <source src={videoUrl} type={videoFile.type} />
                  Your browser does not support the video tag.
                </video>
              </div>
            ) : (
              <label
                id="video"
                className="cursor-pointer border border-dashed border-slate-400 rounded-lg bg-slate-300 flex items-center mb-2 justify-center w-full h-[230px]"
              >
                <UploadCloudIcon className="mr-2" />
                <h5 className="text-[10px]">Upload Video</h5>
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
            <AnimatedError isVisible={!!videoError}>{videoError}</AnimatedError>
          </div>

          <div className="mx-5 mt-3">
            <div className="flex justify-end">
              {videoFile && (
                <button
                  onClick={generateThumbnail}
                  disabled={isGeneratingThumbnail}
                >
                  <PiMagicWandFill
                    className={`border m-1 rounded-sm cursor-pointer ${
                      isGeneratingThumbnail && "animate-spin"
                    }`}
                    size={25}
                  />
                </button>
              )}
            </div>
            {thumbnailFile && thumbnailUrl ? (
              <div className="mt-3 relative">
                <IoIosCloseCircle
                  className="absolute -top-3 -right-3 text-red-500 cursor-pointer bg-white rounded-full"
                  size={25}
                  onClick={clearThumbnail}
                />
                <img
                  src={thumbnailUrl}
                  alt="Thumbnail preview"
                  className="w-full h-[230px] object-cover rounded-lg"
                />
              </div>
            ) : (
              <label
                id="thumbnail"
                className="cursor-pointer border border-dashed border-slate-400 rounded-lg bg-slate-300 flex items-center mb-2 justify-center w-full h-[230px]"
              >
                <UploadCloudIcon className="mr-2" />
                <h5 className="text-[10px]">Upload Thumbnail</h5>
                <input
                  id="thumbnail"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleThumbnailChange}
                  ref={thumbnailInputRef}
                />
              </label>
            )}
            <AnimatedError isVisible={!!thumbnailError}>
              {thumbnailError}
            </AnimatedError>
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
            Upload Video
          </DialogTitle>
          <DialogDescription />
          <div className="bg-black h-[1px] w-full" />
          {content}
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
