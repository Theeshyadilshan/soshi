import NavBar from "@/components/NavBar";
import SideBar from "@/components/SideBar";
import React from "react";
import LayoutResponsive from "./LayoutResponsive";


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
    </div>
  );
}
