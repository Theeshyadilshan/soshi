import { cn } from "@/lib/utils";
import { AiFillLike } from "react-icons/ai";

interface LikeIconProps {
  className?: string;
}

export default function LikeIcon({ className }: LikeIconProps) {
  return (
    <div
      className={cn(
        "p-1 border border-black rounded-sm cursor-pointer",
        className
      )}
    >
      <AiFillLike />
    </div>
  );
}
