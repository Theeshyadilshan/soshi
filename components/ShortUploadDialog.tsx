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
    shortFile,
    shortUrl,
    thumbnailUrl,
    processingLoading,
    uploadStatus,
    setshortFile,
    setThumbnailFile,
    clearshort,
    upload,
    getProcessingshortDetails,
    resetshortProcessing,
    shortDataLoading,
    shortTitle,
  } = useShortUploadStore();
  const [open, setOpen] = useState(false);

  const shortRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const [videoError, setVideoError] = useState("");

  const togglePlayPause = () => {
    const short = shortRef.current;
    if (short) {
      if (short.paused) {
        short.play();
        setIsPlaying(true);
      } else {
        short.pause();
        setIsPlaying(false);
      }
    }
  };

  const [isGeneratingThumbnail, setIsGeneratingThumbnail] = useState(false);

  const generateThumbnail = (shortFile: File): Promise<File | null> => {
    return new Promise((resolve) => {
      if (!shortFile) {
        resolve(null);
        return;
      }

      const short = document.createElement("video");
      short.src = URL.createObjectURL(shortFile);
      short.crossOrigin = "anonymous";
      short.preload = "metadata";

      short.onloadedmetadata = () => {
        short.currentTime = Math.min(1.5, short.duration - 0.1);
      };

      short.onseeked = () => {
        const canvas = document.createElement("canvas");
        canvas.width = short.videoWidth;
        canvas.height = short.videoHeight;

        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(short, 0, 0, canvas.width, canvas.height);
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

      short.onerror = () => {
        console.error("Error loading short");
        resolve(null);
      };
    });
  };

  const { socket } = useSocketIO();

  const shortInputRef = useRef<HTMLInputElement>(null);

  const handleshortChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files ? e.target.files[0] : null;
    setshortFile(file);
    if (shortInputRef.current) {
      shortInputRef.current.value = "";
    }
  };

  const onSubmit = async (data: ShortFormData) => {
  // Clear previous video error
  setVideoError("");

  // Validate video file
  if (!shortFile) {
    setVideoError("Video is required");
    return;
  }

  const formData = new FormData();
  formData.append("description", data.description);
  formData.append("file", shortFile);

  try {
    // Generate thumbnail (optional, but won’t set error if it fails)
    const thumbnail = await generateThumbnail(shortFile);
    if (thumbnail) {
      formData.append("thumbnail", thumbnail);
      setThumbnailFile(thumbnail);
    }

    // Upload
    await upload(formData);
    reset()
  } catch (error) {
    console.error("Upload error:", error);
    // Optionally: show a user-friendly error message
  }
};


  useEffect(() => {
    if (socket)
      socket.on("short-process", (data: any) => {
        resetshortProcessing();
        reset();
      });
  }, [socket]);

  useEffect(() => {
    getProcessingshortDetails();
  }, []);

  let content;

  if (shortDataLoading) {
    content = <span>loading</span>;
  } else if (processingLoading) {
    content = (
      <div>
        <h2 className="text-lg font-bold my-2 ml-1">{shortTitle}</h2>
        <div className="relative">
          <div className="w-[230px] min-h-[300px] bg-black mx-auto flex items-center">
            <img
              src={thumbnailUrl!}
              alt="Thumbnail preview"
              className=" object-contain rounded-lg"
            />
          </div>
          <div className="absolute inset-0 flex left-1/2 -translate-x-1/2 items-center justify-center w-[230px] min-h-[300px] bg-gray-800/30 rounded-lg">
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
            {shortFile && shortUrl ? (
              <div
                className="mt-3 relative w-[230px] min-h-[300px] bg-black flex items-center mx-auto cursor-pointer"
                onClick={togglePlayPause}
              >
                <IoIosCloseCircle
                  className="absolute -top-3 -right-3 text-red-500 cursor-pointer bg-white rounded-full"
                  size={25}
                  onClick={clearshort}
                />

                <video
                  ref={shortRef}
                  width="100%"
                  key={shortUrl}
                  onEnded={() => setIsPlaying(false)}
                >
                  <source src={shortUrl} type={shortFile.type} />
                  Your browser does not support the short tag.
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
                id="short"
                className="cursor-pointer border border-dashed border-slate-400 rounded-lg bg-slate-300 flex items-center mb-2 justify-center w-[230px] h-[300px] mx-auto"
              >
                <UploadCloudIcon className="mr-2" />
                <h5 className="text-[10px]">Upload Short</h5>
                <input
                  id="short"
                  type="file"
                  accept="short/*"
                  className="hidden"
                  onChange={handleshortChange}
                  ref={shortInputRef}
                />
              </label>
            )}
            <AnimatedError isVisible={!!videoError}>{videoError}</AnimatedError>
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
