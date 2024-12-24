import NavBar from "@/components/NavBar";
import React from "react";
import ChatSideBar from "./_components/ChatSideBar";
import LayoutResponsive from "./_components/LayoutResponsive";

export default function ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative">
      <ChatSideBar />
      <div className="flex">
        <LayoutResponsive>{children}</LayoutResponsive>
      </div>
    </div>
  );
}
