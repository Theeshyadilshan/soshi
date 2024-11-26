import { z } from "zod";

export const replySchema = z.object({
    reply: z
      .string()
      .min(1, { message: "Reply must be at least 1 characters" })
      .max(300, { message: "Reply can't exceed 300 characters" }),
  });