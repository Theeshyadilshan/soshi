import Image from 'next/image'
import React from 'react'

export default function UserTile() {
  return (
    <div className='flex items-center gap-2 p-2 mb-1 text-sm bg-[#F6F6F6] rounded-md mx-2'>
      <Image src={'/assets/profile.png'} alt='profile pic' width={50} height={50}/>
      <h3>Chamindu Nevandith</h3>
    </div>
  )
}
