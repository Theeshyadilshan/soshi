import { z } from "zod";

export const createPostSchema = z.object({
    image: z.instanceof(File).nullable().optional(),
    description: z
      .string()
      .min(5, { message: "Description must be at least 5 characters long" })
      .max(1500, { message: "Description cannot exceed 1500 characters" }),
  });
  
export type CreatePostFormData = z.infer<typeof createPostSchema>;