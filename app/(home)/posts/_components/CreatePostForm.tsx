"use client";

import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { IoIosCloseCircle } from "react-icons/io";
import { FaImage } from "react-icons/fa6";
import {
  CreatePostFormData,
  createPostSchema,
} from "@/schema/createPostSchema";
import { AnimatedError } from "@/components/AnimatedError";
import { toast } from "@/hooks/use-toast";
import { usePostStore } from "@/store/usePostStore";

export default function CreatePostForm() {
  const [isLoading, setIsLoading] = useState(false);
  const { createPost,createError } = usePostStore();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CreatePostFormData>({
    resolver: zodResolver(createPostSchema),
    defaultValues: {
      image: null,
      description: "",
    },
  });

  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const onSubmit: SubmitHandler<CreatePostFormData> = async (data) => {
    setIsLoading(true);
    const success = await createPost(data);
    setIsLoading(false);

    if (success) {
      toast({
        description: "Post created successfully!",
      });
      reset();
      removeImage();
    } 
  };

  const handleImagePreview = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setPreviewImage(URL.createObjectURL(file));
      setValue("image", file);
    }
  };

  const removeImage = () => {
    setPreviewImage(null);
    setValue("image", null);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-[#E7E7E7] px-5 py-5 rounded-lg"
    >
      <div className="flex items-center mb-3 justify-between">
        {previewImage ? (
          <div className="relative w-24 h-24">
            <img
              src={previewImage}
              alt="Preview"
              className="rounded-lg w-full h-full object-cover"
            />
            <IoIosCloseCircle
              onClick={removeImage}
              className="text-red-500 absolute -top-2 -right-2 cursor-pointer text-lg"
            />
          </div>
        ) : (
          <label
            htmlFor="post-img"
            className="flex gap-2 items-center hover:bg-hoverBlue p-1 duration-300 rounded-sm cursor-pointer"
          >
            <div className="p-1 bg-primary-blue text-white rounded-sm">
              <FaImage />
            </div>
            <h4 className="text-[12px]">Upload Image</h4>
          </label>
        )}

        <input
          type="file"
          id="post-img"
          accept="image/*"
          className="hidden"
          {...register("image")}
          onChange={handleImagePreview}
        />
        <button
          disabled={isLoading}
          type="submit"
          className="bg-primary-blue text-white px-2 py-1 rounded-sm text-sm font-medium"
        >
          Post
        </button>
      </div>

      <textarea
        rows={3}
        className="w-full resize-none rounded-lg border-black border-b-[3px] border-r-[3px] p-2 placeholder:text-[12.5px] bg-white"
        placeholder="✎ Write something here..."
        {...register("description")}
      ></textarea>
      <AnimatedError isVisible={!!errors.description}>
        {errors.description?.message}
      </AnimatedError>
      <AnimatedError isVisible={!!createError}>
        {createError}
      </AnimatedError>
    </form>
  );
}
