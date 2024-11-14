import { cn } from "@/lib/utils";
import { AiFillDislike } from "react-icons/ai";

interface DisLikeIconProps {
  className?: string;
}

export default function DisLikeIcon({ className }: DisLikeIconProps) {
  return (
    <div
      className={cn(
        "p-1 border border-black rounded-sm cursor-pointer",
        className
      )}
    >
      <AiFillDislike />
    </div>
  );
}
