"use client";
import ChatSearch from "./ChatSearch";
import UserTile from "./UserTile";
import { useSearchParams } from "next/navigation";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useChats } from "@/hooks/useChats";
import { useSession } from "next-auth/react";

export default function ChatSideBar() {
  const { getChats } = useChats();
  const { data, error, isLoading } = getChats();
  const searchParams = useSearchParams();
  const chatId = searchParams.get("chatId");
  const { data: session, status } = useSession();

  const hiddenClass = chatId === null ? "" : "max-lg:hidden";
  return (
    <div
      className={`${hiddenClass} lg:w-[250px] xl:w-[302px] max-lg:w-[calc(100%-302px)] max-md:w-full bg-[#FCFCFC] fixed `}
    >
      <div className="h-[8svh] flex items-center justify-center">
        <ChatSearch />
      </div>
      <div className="h-[80svh] overflow-y-auto mt-1">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <LoadingSpinner />
          </div>
        ) : (data ?? []).length > 0 ? (
          data
            ?.filter((user) => user.users?.length > 1)
            .map((user) => (
              <UserTile
                key={user.id}
                chatId={user.id}
                userName={
                  user.name ??
                  user.users.filter(
                    (user) => user.id !== Number(session?.user.id)
                  )[0]?.name
                }
                lastMsg={user.messages[0]?.content}
              />
            ))
        ) : (
          <div className="mt-5 mx-2 text-slate-500">No Conversations yet</div>
        )}
      </div>
    </div>
  );
}
