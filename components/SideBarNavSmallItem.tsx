import React, { SVGProps } from "react";
import { HomeIcon } from "@radix-ui/react-icons";
import Link from "next/link";

type SideBarNavSmallItemProps = {
  href: string;
  Icon: React.ElementType;
  text: string;
};

export default function SideBarNavSmallItem({
  href,
  Icon,
  text,
}: SideBarNavSmallItemProps) {
  return (
    <Link href={href}>
      <div className="flex flex-col items-center gap-2  hover:bg-[#a9def959] rounded-lg py-2 duration-300">
        <div className="w-[32px] h-[32px] bg-[#A9DEF9] text-black rounded-md flex items-center justify-center">
          <Icon
            className="w-4 h-4"
            style={{
              stroke: "black",
              strokeWidth: 0.2,
            }}
          />
        </div>
        <h3 className="font-medium text-sm">{text}</h3>
      </div>
    </Link>
  );
}
