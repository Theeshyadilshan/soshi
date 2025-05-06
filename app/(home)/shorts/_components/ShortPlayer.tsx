import Image from 'next/image'
import React from 'react'
import ShortLikeButton from './ShortLikeButton'
import ShortDislikeButton from './ShortDislikeButton'
import ShortCommentButton from './ShortCommentButton'
import ShortMoreButton from './ShortMoreButton'

export default function ShortPlayer() {
  return (
    <div className='flex items-center gap-3'>
      <Image src='/assets/short.png' alt={'short'} width={305} height={509}/>
      <div className='flex flex-col gap-3'>
        <ShortLikeButton/>
        <ShortDislikeButton/>
        <ShortCommentButton/>
        <ShortMoreButton/>
      </div>
    </div>
  )
}
