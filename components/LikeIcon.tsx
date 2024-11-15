import { cn } from "@/lib/utils";
import { AiFillLike } from "react-icons/ai";

interface LikeIconProps {
  className?: string;
  value:number
}

export default function LikeIcon({ className,value }: LikeIconProps) {
  return (
    <div
      className={cn(
        "p-1 border border-black rounded-sm cursor-pointer flex items-center gap-1",
        className
      )}
    >
      <AiFillLike />
      <div className="h-full w-[1px] bg-black"></div>
      <h5 className="text-[10px]">{value}</h5>
    </div>
  );
}
