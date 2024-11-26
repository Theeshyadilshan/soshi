import { cn } from "@/lib/utils";
import { AiFillLike } from "react-icons/ai";
import { motion } from "framer-motion";

interface LikeIconProps {
  className?: string;
  value: number;
  onClick: () => void;
}

export default function CommentLikeIcon({ className, value, onClick }: LikeIconProps) {
  return (
    <div
      className={cn(
        "p-1 border border-black rounded-sm cursor-pointer flex items-center gap-1 w-fit ml-auto",
        className
      )}
      onClick={onClick}
    >
      <AiFillLike />
      <div className="h-[15px] w-[1px] bg-black"></div>
      <motion.h5
        className="text-[10px]"
        key={value} 
        initial={{ opacity: 0 }} 
        animate={{ opacity: 1 }}  
        exit={{ opacity: 0 }} 
        transition={{ duration: 0.3 }} 
      >
        {value}
      </motion.h5>
    </div>
  );
}
