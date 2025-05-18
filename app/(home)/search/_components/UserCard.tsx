import React, { useState } from "react";
import Link from "next/link";
import PrimaryButton from "@/components/PrimaryButton";
import { useSession } from "next-auth/react";
import { toggleFollowAction } from "@/actions/user";

type UserCardProps = {
  name: string;
  id: number;
  image?: string | null;
  isFollowing?: boolean;
};

export default function UserCard({
  name,
  id,
  image,
  isFollowing = false,
}: UserCardProps) {
  const session = useSession();
  const currentUser = session.data?.user;
  const [following, setFollowing] = useState(isFollowing);

  const handleToggleFollow = () => {
    setFollowing(!following);
    toggleFollowAction(id);
  };

  return (
    <div className="flex items-center p-4 border justify-between rounded-lg shadow-sm space-x-4 mx-auto mb-2 ">
      <Link href={`/user/${id}`} className="flex items-center gap-3">
        <img
          src={image || "/assets/profile.png"}
          alt={name}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div className="flex-1">
          <div className="text-base font-medium">{name}</div>
        </div>
      </Link>
      {id.toString() === currentUser?.id ? (
        <Link href="/">
          <PrimaryButton className="h-[41px] w-[126px] max-md:h-[38px] max-md:w-[121px] text-sm font-normal cursor-pointer">
            Edit Profile
          </PrimaryButton>
        </Link>
      ) : (
        <PrimaryButton
          className="h-[41px] w-[126px] max-md:h-[38px] max-md:w-[121px] text-sm font-normal cursor-pointer"
          onClick={(e) => {
            e.stopPropagation();
            handleToggleFollow();
          }}
        >
          {following ? "Unfollow" : "Follow"}
        </PrimaryButton>
      )}
    </div>
  );
}
