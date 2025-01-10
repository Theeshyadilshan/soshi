"use client";
import { useChatStore } from "@/store/useChatStore";
import ChatSearch from "./ChatSearch";
import UserTile from "./UserTile";
import { useSearchParams } from "next/navigation";
import { useUser } from "@/hooks/useUser";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function ChatSideBar() {
  const { users } = useChatStore();
  const { getFollowers } = useUser();
  const { data, error, isLoading } = getFollowers();
  const searchParams = useSearchParams();
  const userId = searchParams.get("userId");

  const hiddenClass = userId === null ? "" : "max-lg:hidden";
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
        ) : (
          data?.map((user) => (
            <UserTile key={user.id} userId={user.id} userName={user.name} />
          ))
        )}
      </div>
    </div>
  );
}
