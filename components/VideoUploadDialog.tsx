"use client";
import { IoCloudUploadOutline } from "react-icons/io5";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import VideoIcon from "./VideoIcon";
import { Input } from "./ui/input";
import { AnimatedError } from "./AnimatedError";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "./ui/button";
import { UploadCloudIcon } from "lucide-react";

const videoSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().min(1, "Description is required"),
});

type VideoFormData = z.infer<typeof videoSchema>;

export default function VideoUploadDialog({children}:{children:React.ReactNode}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VideoFormData>({
    resolver: zodResolver(videoSchema),
  });

  const onSubmit = (data: VideoFormData) => {
    console.log("Form Data:", data);
  };

  return (
    <Dialog>
      <DialogTrigger>
        {children}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-[24px] font-bold">
            Upload Video
          </DialogTitle>
          <div className="bg-black h-[1px] w-full" />
          <div>
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-2 my-3"
            >
              <div>
                <Input placeholder="Name" {...register("name")} />
                <AnimatedError isVisible={!!errors.name}>
                  {errors.name?.message}
                </AnimatedError>
              </div>
              <div>
                <Input placeholder="Description" {...register("description")} />
                <AnimatedError isVisible={!!errors.description}>
                  {errors.description?.message}
                </AnimatedError>
              </div>
              <div className="mx-5 mt-3">
                <label
                  id="thumbnail"
                  className="cursor-pointer border border-dashed border-slate-400 rounded-lg bg-slate-300 flex items-center justify-center w-full h-[230px]"
                >
                  <UploadCloudIcon className="mr-2" />
                  <h5 className="text-[10px]">Upload Thumbnail</h5>
                  <input
                    id="thumbnail"
                    type="file"
                    accept="image/*"
                    className="hidden"
                  />
                </label>
              </div>
              <Button
                type="submit"
                className="mt-4 p-2 bg-black hover:bg-black/70 text-white"
              >
                Upload
              </Button>
            </form>
          </div>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  );
}
