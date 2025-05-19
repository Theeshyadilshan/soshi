import { cn } from "@/lib/utils";
import { BsThreeDotsVertical } from "react-icons/bs";
interface ThreeDotsIconProps {
  className?: string;
}
export default function ThreeDotsIcon({ className }: ThreeDotsIconProps) {
  return (
    <div
      className={cn(
        "p-1  rounded-sm cursor-pointer w-fit mx-2",
        className
      )}
    >
      <BsThreeDotsVertical size={20}/>
    </div>
  );
}
