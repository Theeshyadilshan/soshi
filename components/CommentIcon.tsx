import { cn } from "@/lib/utils";
import { MdComment } from "react-icons/md";
interface CommentIconProps {
    className?: string;
    onClick:()=>void
  }
export default function CommentIcon({ className,onClick }: CommentIconProps) {
    return (
      <div
        className={cn(
          "p-1 border border-black rounded-sm cursor-pointer",
          className
        )}
        onClick={onClick}
      >
        <MdComment />
      </div>
    );
  }
