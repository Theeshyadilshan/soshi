import { replySchema } from "@/schema/createReplySchema";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import { IoMdSend } from "react-icons/io";
import { AnimatePresence, motion } from "framer-motion";

type ReplyFormData = {
  reply: string;
};

export default function ReplySection({ isReplyOpen }: { isReplyOpen: boolean }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ReplyFormData>({
    resolver: zodResolver(replySchema),
  });

  const onSubmit = (data: any) => {
    console.log("Reply submitted:", data);
    reset();
  };

  const replyVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  return (
    <AnimatePresence>
      {isReplyOpen && (
        <motion.div
          className="reply-section"
          initial="hidden"
          animate="visible"
          exit="exit"
          variants={replyVariants}
          transition={{ duration: 0.3 }}
        >
          <div className="h-[1px] bg-slate-600 mb-3 mt-1"></div>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="border-[1px] border-[#00000099] rounded-md pl-3 pr-5 flex items-center bg-white"
          >
            <input
              {...register("reply")}
              type="text"
              className="border-none outline-none py-3 w-full placeholder:text-black text-sm placeholder:text-sm"
              placeholder="Type A Reply"
            />
            <button type="submit">
              <IoMdSend size={20} />
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
