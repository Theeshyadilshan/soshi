import NavBar from "@/components/NavBar";
import React from "react";
import LayoutResponsive from "../LayoutResponsive";
import ChatSideBar from "./_components/ChatSideBar";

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
