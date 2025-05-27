'use client'
import { IoIosPower } from "react-icons/io";
import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      className="flex items-center gap-2"
      onClick={() => signOut({ callbackUrl: '/signin' })}
    >
      <div className="p-1 rounded-sm bg-[#D90429]">
        <IoIosPower />
      </div>
      <h4>Log Out</h4>
    </button>
  );
}
