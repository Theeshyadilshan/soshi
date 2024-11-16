import { cn } from "@/lib/utils";
import { AiFillDislike } from "react-icons/ai";
import { motion } from "framer-motion";


interface DisLikeIconProps {
  className?: string;
  value:number
  onClick:()=>void

}

export default function DisLikeIcon({ className,value,onClick }: DisLikeIconProps) {
  return (
    <div
      className={cn(
        "p-1 border border-black rounded-sm cursor-pointer flex items-center gap-1",

        className
      )}
      onClick={onClick}
    >
      <AiFillDislike />
      <div className="h-full w-[1px] bg-black"></div>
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
