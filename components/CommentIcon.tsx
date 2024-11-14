import { cn } from "@/lib/utils";
import { MdComment } from "react-icons/md";
interface CommentIconProps {
    className?: string;
  }
export default function CommentIcon({ className }: CommentIconProps) {
    return (
      <div
        className={cn(
          "p-1 border border-black rounded-sm cursor-pointer",
          className
        )}
      >
        <MdComment />
      </div>
    );
  }
