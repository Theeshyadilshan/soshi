import NavBar from "@/components/NavBar";
import SideBar from "@/components/SideBar";
import React from "react";
import LayoutResponsive from "./LayoutResponsive";
import Call from "@/components/Call";
import { SocketIOProvider } from "@/providers/SocketContextProvider";

export default function ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div>
      <SocketIOProvider>
        <NavBar />
        <div className="flex">
          <SideBar />
          <LayoutResponsive>{children}</LayoutResponsive>
        </div>
        <Call />
      </SocketIOProvider>
    </div>
  );
}
