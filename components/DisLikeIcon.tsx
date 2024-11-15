import { cn } from "@/lib/utils";
import { AiFillDislike } from "react-icons/ai";

interface DisLikeIconProps {
  className?: string;
  value:number
}

export default function DisLikeIcon({ className,value }: DisLikeIconProps) {
  return (
    <div
      className={cn(
        "p-1 border border-black rounded-sm cursor-pointer flex items-center gap-1",

        className
      )}
    >
      <AiFillDislike />
      <div className="h-full w-[1px] bg-black"></div>
      <h5 className="text-[10px]">{value}</h5>
    </div>
  );
}
