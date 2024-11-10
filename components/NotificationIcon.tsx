import React from 'react'
import { BellIcon } from "@radix-ui/react-icons";

export default function NotificationIcon() {
  return (
    <div className='max-md:size-[40px] size-[50px] bg-secondary flex items-center justify-center rounded-lg cursor-pointer'>
      <BellIcon className='size-5'/>
    </div>
  )
}
