"use client";
import LoadingSpinner from "@/components/LoadingSpinner";
import PrimaryButton from "@/components/PrimaryButton";
import { useUser } from "@/hooks/useUser";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { BiMessageRounded } from "react-icons/bi";
import React from "react";
import { createChatIfNotExists } from "@/actions/chat";
import { useRouter } from "next/navigation";
import { PROFILE_IMG } from "@/lib/utils";
import { useAuthDialogStore } from "@/store/useAuthDialogStore";

export default function UserProfile() {
  const params = useParams();
  const userId = params.userId;
  const session = useSession();
  const currentUser = session.data?.user;
  const { getUserDetails, toggleFollow } = useUser();
  const { data, isLoading } = getUserDetails(Number(userId));
  const user = data?.user;
  const router = useRouter();

  const pathname = usePathname();
  const isActive = (link: string) => {
    return pathname === link ? "bg-[#F2EDED]" : "bg-[#FFF]";
  };
  const sendMsg = async () => {
    if (user) {
      const chat = await createChatIfNotExists(user.id);
      router.push(`/chat/?chatId=${chat.chat?.id}`);
    }
  };
  const { openDialog } = useAuthDialogStore();
  return (
    <div>
      <div className="flex justify-center my-4">
        {isLoading ? (
          <div className="h-[132px] max-md:h-[118px] flex items-center">
            <LoadingSpinner />
          </div>
        ) : (
          <div className="flex gap-3 ">
            <Image
              src={user?.image ?? PROFILE_IMG}
              width={132}
              height={132}
              alt="profile"
              className="h-fit rounded-lg border-b-4 border-r-4 max-md:size-[118px] border-black"
            />
            <div className="text-center">
              <h2 className="font-[500]">{user?.name}</h2>
              <h4 className="text-sm text-[#3B3B3B] mb-2">@{user?.username}</h4>
              <div className="text-[13px] mb-2 flex gap-2">
                <div>
                  <span className="font-[500]"> {user?.followers.length} </span>
                  <span> Followers </span>
                </div>
                <div>
                  <span className="font-[500]">{user?.following.length} </span>
                  <span> Following</span>
                </div>
              </div>
              <div className="flex gap-2 items-center">
                {userId === currentUser?.id ? (
                  <Link href="/">
                    <PrimaryButton className="h-[41px] w-[126px] max-md:h-[38px] max-md:w-[121px] text-sm font-normal">
                      Edit Profile
                    </PrimaryButton>
                  </Link>
                ) : (
                  <PrimaryButton
                    className="h-[41px] w-[126px] max-md:h-[38px] max-md:w-[121px] text-sm font-normal"
                    onClick={() => {
                      currentUser ? toggleFollow.mutate(Number(userId)) : openDialog();
                    }}
                  >
                    {user?.followers.some(
                      (follower) =>
                        follower.followerId === Number(currentUser?.id)
                    )
                      ? "Unfollow"
                      : "Follow"}
                  </PrimaryButton>
                )}
                {currentUser && (
                  <button onClick={sendMsg}>
                    <BiMessageRounded size={30} />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="flex justify-center">
        <div className="flex border border-black bg-[#FCFCFC] rounded-md text-sm">
          <Link href={`/user/${userId}`}>
            <div
              className={`rounded-l-md py-2 w-[140px] max-md:w-[111px] text-center border-black border-r-[1px] ${isActive(
                `/user/${userId}`
              )}`}
            >
              Videos
            </div>
          </Link>
          <Link href={`/user/${userId}/shorts`}>
            <div
              className={`py-2 w-[140px] max-md:w-[111px] text-center border-black border-r-[1px] ${isActive(
                `/user/${userId}/shorts`
              )}`}
            >
              Shorts
            </div>
          </Link>

          <Link href={`/user/${userId}/posts`}>
            <div
              className={`rounded-r-md py-2 w-[140px] max-md:w-[111px] text-center ${isActive(
                `/user/${userId}/posts`
              )}`}
            >
              Posts
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
