import React, { useState } from "react";
import ChatMsg from "./ChatMsg";
import { FaSmile } from "react-icons/fa";
import { IoSend } from "react-icons/io5";
import { sendMessageAction } from "@/actions/chat";
import { useSession } from "next-auth/react";
import { useChats } from "@/hooks/useChats";
import { format } from "date-fns";

export type Messages = {
  id: number;
  createdAt: Date;
  content: string;
  senderId: number;
  sender: {
    id: number;
    name: string;
    username: string;
    image: string | null;
  };
};

interface ChatProps {
  receiverId?: number;
  messages: Messages[];
  chatId: string;
}

export default function Chat({ receiverId, messages, chatId }: ChatProps) {
  const { data: session } = useSession();
  const [message, setMessage] = useState<string>("");
  const { addMessage } = useChats();

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(event.target.value);
  };

  const handleSendMessage = () => {
    if (receiverId && message.trim()) {
      addMessage(Number(chatId), message, Number(session?.user.id));
      sendMessageAction(message, receiverId);
      setMessage("");
    }
  };
  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    handleSendMessage();
  };
  let previousDate: string | null = null;
  return (
    <div>
      <div className="h-[72svh] overflow-y-auto w-full px-[2svh]">
        {messages.map((msg, index) => {
          const currentDate = new Date(msg.createdAt);
          const formattedDate = format(currentDate, "yyyy-MM-dd");
          const showDate = formattedDate !== previousDate;
          previousDate = formattedDate;

          return (
            <div key={msg.id}>
              {showDate && (
                <div className="text-gray-500 text-xs mb-2 text-center">
                  {format(currentDate, "MMMM dd, yyyy")}
                </div>
              )}
              <div
                className="flex"
                style={{
                  justifyContent:
                    Number(session?.user.id) === msg.senderId ? "end" : "start",
                }}
              >
                <ChatMsg message={msg} />
              </div>
            </div>
          );
        })}
      </div>
      <div className="h-[9svh] flex items-center">
        <form
          className="border-2 border-black rounded-lg flex px-[4svh] mx-[3svh] py-3 w-full"
          onSubmit={handleSubmit}
        >
          <input
            className="w-full outline-none"
            type="text"
            value={message}
            onChange={handleInputChange}
            placeholder="Type a message..."
          />
          <div className="flex items-center gap-4">
            <FaSmile size={20} className="cursor-pointer" />
            <IoSend
              size={20}
              className="cursor-pointer"
              onClick={handleSendMessage}
            />
          </div>
        </form>
      </div>
    </div>
  );
}
