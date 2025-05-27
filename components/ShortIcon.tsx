import React from 'react'
import { SiYoutubeshorts } from "react-icons/si";


export default function ShortIcon() {
  return (
    <div className='max-md:size-[32px] size-[40px] bg-secondary flex items-center justify-center rounded-lg cursor-pointer'>
      <SiYoutubeshorts className='size-5'/>
    </div>
  )
}
