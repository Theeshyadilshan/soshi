import { z } from "zod";

export const commentSchema = z.object({
    comment: z
      .string()
      .min(1, { message: "Comment must be at least 1 characters" })
      .max(300, { message: "Comment can't exceed 300 characters" }),
  });