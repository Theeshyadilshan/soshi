import React from "react";
import ChatMsg from "./ChatMsg";
import { FaSmile, FaFile } from "react-icons/fa";

export default function Chat() {
  return (
    <div>
      <div className="h-[68vh] overflow-y-auto w-full px-2">
        {[1, 2, 3, 4, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6].map(
          (key, index) => (
            <ChatMsg key={index} />
          )
        )}
      </div>

      <div className="border-2 border-black rounded-lg flex px-4 py-3 mx-2 mb-1 mt-2">
        <input className="w-full outline-none" type="text" />
        <div className="flex items-center gap-4">
          <FaSmile size={20} />
          <FaFile size={20} />
        </div>
      </div>
    </div>
  );
}
