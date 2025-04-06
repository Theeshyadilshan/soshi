import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

export default function VideoCard({id}:{id:number}) {
  return (
    <Link className='mx-auto w-full' href={`/video/${id}`}>
      <Image src='/assets/video.png' width={336} height={200} alt='video' className='rounded-xl cursor-pointer w-full mx-auto'/>
      <div className='flex gap-2 mt-1'>
        <Image src='/assets/profile.png' className='w-[45px] h-[49px] object-scale-down cursor-pointer' width={45} height={49} alt='profile'/>
        <div>
            <h5 className='text-base font-medium line-clamp-2'>How to make a ui design</h5>
            <h6 className='text-[10px] text-slate-500'>Chamindu</h6>
            <h6 className='text-[10px] text-slate-500'>
                <span>294k views . </span>
                <span>2 Months ago</span>
            </h6>
        </div>
      </div>
    </Link>
  )
}
