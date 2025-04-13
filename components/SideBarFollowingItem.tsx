'use client'
import Image, { StaticImageData } from "next/image";
import Link from "next/link";
import React from "react";
import { motion } from "framer-motion"; // Import Framer Motion
import Logo from "@/public/assets/profile.png";

type SideBarFollowingItemProps = {
  href: string;
  text: string;
  image?: string | StaticImageData|null;
};

const itemVariants = {
  hidden: { opacity: 0, x: -50 },
  visible: { opacity: 1, x: 0 },
};

export default function SideBarFollowingItem({
  href,
  text,
  image,
}: SideBarFollowingItemProps) {
  return (
    <Link href={href}>
      <motion.div
        className="flex items-center gap-5 px-5 hover:bg-[#a9def959] rounded-lg py-2 duration-300"
        initial="hidden"
        animate="visible"
        exit="hidden"
        variants={itemVariants}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        <div>
          <Image src={image??Logo} alt={text} width={34} height={34} />
        </div>
        <h3 className="font-medium line-clamp-1">{text}</h3>
      </motion.div>
    </Link>
  );
}
