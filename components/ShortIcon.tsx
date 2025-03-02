import React from 'react'
import { ArchiveIcon } from "@radix-ui/react-icons";

export default function ShortIcon() {
  return (
    <div className='max-md:size-[32px] size-[40px] bg-secondary flex items-center justify-center rounded-lg cursor-pointer'>
      <ArchiveIcon className='size-5'/>
    </div>
  )
}
