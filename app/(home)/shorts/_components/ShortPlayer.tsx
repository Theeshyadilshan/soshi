import Image from "next/image";
import React, { useState } from "react";
import ShortLikeButton from "./ShortLikeButton";
import ShortDislikeButton from "./ShortDislikeButton";
import ShortCommentButton from "./ShortCommentButton";
import ShortMoreButton from "./ShortMoreButton";


export default function ShortPlayer() {
     
  
  return (
    <div className="flex items-center gap-3">
      <Image
        src="/assets/short.png"
        alt={"short"}
        width={305}
        height={509}
        className="max-[450px]:w-screen max-[450px]:h-[90svh]"
      />
      <div className="flex flex-col gap-3 max-[450px]:absolute max-[450px]:text-white right-2">
        <ShortLikeButton />
        <ShortDislikeButton />
        <ShortCommentButton />
        <ShortMoreButton />
      </div>
      
    </div>
  );
}
