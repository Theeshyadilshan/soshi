import React from 'react'
import { VideoIcon as VideoRadixIcon } from "@radix-ui/react-icons";

export default function VideoIcon() {
  return (
    <div className='max-md:size-[40px] size-[50px] bg-secondary flex items-center justify-center rounded-lg cursor-pointer'>
      <VideoRadixIcon className='size-5'/>
    </div>
  )
}
