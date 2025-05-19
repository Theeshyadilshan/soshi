"use client";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import SearchBarMobile from "./SearchBarMobile";
import { useState } from "react";

export default function SearchIcon() {
  const [showSearch, setShowSearch] = useState(false);
  return (
    <div className="max-md:size-[32px] size-[50px] bg-secondary flex items-center justify-center rounded-lg cursor-pointer">
      <MagnifyingGlassIcon
        className="size-5"
        onClick={() => setShowSearch((prev) => !prev)}
      />
      {showSearch && <SearchBarMobile />}
    </div>
  );
}
