import React from 'react'
import { VideoIcon as VideoRadixIcon } from "lucide-react";

export default function VideoIcon() {
  return (
    <div className='max-md:size-[32px] size-[40px] bg-secondary flex items-center justify-center rounded-lg cursor-pointer'>
      <VideoRadixIcon className='size-5'/>
    </div>
  )
}
