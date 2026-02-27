import React, { SVGProps } from "react";
import { HomeIcon } from "@radix-ui/react-icons";
import Link from "next/link";

type SideBarNavItemProps = {
  href: string;
  Icon: React.ElementType;
  text: string;
};

export default function SideBarNavItem({
  href,
  Icon,
  text,
}: SideBarNavItemProps) {
  return (
    <Link href={href}>
      <div className="flex items-center gap-5 px-5 hover:bg-[#a9def959] rounded-lg py-2 duration-300">
        <div className="w-[32px] h-[32px] bg-[#A9DEF9] rounded-md flex items-center justify-center">
          <Icon
            className="w-4 h-4"
            style={{ stroke: "black", strokeWidth: 0.2 }}
          />
        </div>
        <h3 className="font-medium">{text}</h3>
      </div>
    </Link>
  );
}
