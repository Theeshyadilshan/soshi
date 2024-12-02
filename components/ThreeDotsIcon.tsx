import { cn } from "@/lib/utils";
import { BsThreeDotsVertical } from "react-icons/bs";
interface ThreeDotsIconProps {
  className?: string;
}
export default function ThreeDotsIcon({ className }: ThreeDotsIconProps) {
  return (
    <div
      className={cn(
        "p-1 border border-black rounded-sm cursor-pointer w-fit",
        className
      )}
    >
      <BsThreeDotsVertical />
    </div>
  );
}
