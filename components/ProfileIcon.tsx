import React from 'react'
import Image from 'next/image';
import Profile from '@/public/assets/profile.png'

export default function ProfileIcon() {
  return (
    <div className='max-md:size-[40px] size-[50px] bg-secondary flex items-center justify-center rounded-lg cursor-pointer border-b-4 border-r-4 border-black'>
      <Image src={Profile} alt='logo' width={50} height={50}/>
    </div>
  )
}
