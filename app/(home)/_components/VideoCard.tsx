import { formatDateFromNow } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import React, { forwardRef } from 'react';

type VideoCardProps = {
  id: string;
  title: string;
  name: string;
  views: number;
  createdAt: Date;
  thumbnail: string;
  profile: string;
};

const VideoCard = forwardRef<HTMLAnchorElement, VideoCardProps>(({
  id,
  title,
  name,
  views,
  createdAt,
  profile,
  thumbnail
}, ref) => {
  const timeAgo = formatDateFromNow(createdAt);

  return (
    <Link ref={ref} className='mx-auto w-full' href={`/video/${id}`}>
      <Image 
        src={thumbnail} 
        width={336} 
        height={200} 
        alt='video' 
        className='rounded-sm aspect-video cursor-pointer mx-auto w-[300px] h-[180px] object-cover' 
      />
      <div className='flex gap-2 mt-2'>
        <Image 
          src={profile} 
          className='w-[45px] h-[49px] object-scale-down cursor-pointer' 
          width={45} 
          height={49} 
          alt='profile' 
        />
        <div>
          <h5 className='text-base font-medium line-clamp-2'>{title}</h5>
          <h6 className='text-[10px] text-slate-500'>{name}</h6>
          <h6 className='text-[10px] text-slate-500'>
            <span>{views.toLocaleString()} views · </span>
            <span>{timeAgo}</span>
          </h6>
        </div>
      </div>
    </Link>
  );
});

VideoCard.displayName = 'VideoCard';
export default VideoCard;
