import React from "react";
import UserProfile from "./_components/UserProfile";

export default function layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div>
      <UserProfile />
      {children}
    </div>
  );
}
