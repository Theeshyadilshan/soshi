import React, { forwardRef, useState } from "react";
import ChatMsg from "./ChatMsg";
import { FaSmile } from "react-icons/fa";
import { IoSend } from "react-icons/io5";
import { sendMessageAction } from "@/actions/chat";
import { useSession } from "next-auth/react";
import { useChats } from "@/hooks/useChats";
import { format, isToday } from "date-fns";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useSocketIO } from "@/providers/SocketContextProvider";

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

interface ChatProps {
  receiverId?: number;
  messages: Messages[];
  chatId: string;
  isFetchingNextPage: boolean;
}

const Chat = forwardRef<HTMLDivElement, ChatProps>(
  ({ receiverId, messages, chatId, isFetchingNextPage }, ref) => {
    const { data: session } = useSession();
    const [message, setMessage] = useState<string>("");
    const { addMessage } = useChats();
    const { socket } = useSocketIO();

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setMessage(event.target.value);
    };

    const handleSendMessage = async () => {
      if (receiverId && message.trim() && socket) {
        addMessage(Number(chatId), message, Number(session?.user.id));
        const data = {
          chatId: Number(chatId),
          message,
          senderId: Number(session?.user.id),
        };
        socket.emit("new-message", { channel: receiverId, data });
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
        <div className="h-[72svh] overflow-y-auto w-full px-[2svh] flex flex-col-reverse">
          {messages.map((msg, index) => {
            const currentDate = new Date(msg.createdAt);
            const formattedDate = format(currentDate, "yyyy-MM-dd");
            const showDate = formattedDate !== previousDate;
            const formattedShowDate = previousDate;
            previousDate = formattedDate;

            return (
              <div key={index}>
                <div
                  className="flex"
                  style={{
                    justifyContent:
                      Number(session?.user.id) === msg.senderId
                        ? "end"
                        : "start",
                  }}
                >
                  <ChatMsg message={msg} />
                </div>

                {showDate && formattedShowDate && (
                  <div className="text-gray-500 text-xs mb-2 text-center border border-slate-200 px-2 py-1 w-fit rounded-lg mx-auto">
                    {isToday(new Date(formattedShowDate))
                      ? "Today"
                      : format(new Date(formattedShowDate), "MMMM dd, yyyy")}
                  </div>
                )}
              </div>
            );
          })}
          {messages.length === 0 ? (
            <div className="text-gray-500 text-xs text-center mt-5">
              No messages yet
            </div>
          ) : (
            <div
              ref={ref}
              className="text-gray-500 text-xs mb-2 text-center border border-slate-200 px-2 py-1 w-fit rounded-lg mx-auto mt-2"
            >
              {isToday(new Date(previousDate!))
                ? "Today"
                : format(new Date(previousDate!), "MMMM dd, yyyy")}
            </div>
          )}
          {isFetchingNextPage && (
            <div className="flex items-center justify-center">
              <LoadingSpinner />
            </div>
          )}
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
              {/* <FaSmile size={20} className="cursor-pointer" /> */}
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
);
export default Chat;
