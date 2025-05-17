import React from "react";
import { Messages } from "./Chat";
import { format } from "date-fns";

export default function ChatMsg({ message }: { message: Messages }) {
  return (
    <div className="border border-[#E1E1E1] m-1 rounded-lg p-1 max-w-[45%]">
      <h4 className="text-xs">
        {message.content}
      </h4>
      <div className="flex justify-end">
        <span className="text-[#00000099] text-[10px]">{format(new Date(message.createdAt), 'HH:mm a')}</span>
      </div>
    </div>
  );
}
