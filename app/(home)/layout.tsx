import NavBar from "@/components/NavBar";
import SideBar from "@/components/SideBar";
import React from "react";
import LayoutResponsive from "./LayoutResponsive";
import Call from "@/components/Call";


export default function ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div>
      <NavBar />
      <div className="flex">
        <SideBar />
        <LayoutResponsive>{children}</LayoutResponsive>
      </div>
      <Call/>
    </div>
  );
}
