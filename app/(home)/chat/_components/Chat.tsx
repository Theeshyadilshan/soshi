import React from "react";
import ChatMsg from "./ChatMsg";
import { FaSmile } from "react-icons/fa";
import { IoSend } from "react-icons/io5";

export default function Chat() {
  return (
    <div>
      <div className="h-[72svh] overflow-y-auto w-full px-[2svh]">
        {[1, 2, 3, 4, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6].map(
          (key, index) => (
            <ChatMsg key={index} />
          )
        )}
      </div>
      <div className="h-[9svh] flex items-center">
        <div className="border-2 border-black rounded-lg flex px-[4svh] mx-[3svh] py-3 w-full">
          <input className="w-full outline-none" type="text" />
          <div className="flex items-center gap-4">
            <FaSmile size={20} className="cursor-pointer"/>
            <IoSend size={20} className="cursor-pointer"/>
          </div>
        </div>
      </div>
    </div>
  );
}
