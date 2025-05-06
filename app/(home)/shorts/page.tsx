import React from 'react'
import ShortPlayer from './_components/ShortPlayer'
import UpButton from './_components/UpButton'
import DownButton from './_components/DownButton'

export default function ShortPage() {
  return (
    <div className='flex flex-col items-center justify-center h-[90svh]'>
      <ShortPlayer/>
      <div className='fixed right-3 top-[50%] flex flex-col gap-3'>
        <UpButton/>
        <DownButton/>
      </div>
    </div>
  )
}
