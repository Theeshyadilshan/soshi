import { clsx, type ClassValue } from "clsx";
import { error } from "console";
import { twMerge } from "tailwind-merge";
import { z } from "zod";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export const formatError = (error: any) => {
  if (error instanceof z.ZodError) {
    return error.errors.map((e) => e.message).join(", ");
  } else if (error instanceof Error) {
    return error.message;
  }
};
