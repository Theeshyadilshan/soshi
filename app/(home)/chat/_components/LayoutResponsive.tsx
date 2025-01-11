'use client';
import { useSearchParams } from 'next/navigation';
import React from 'react';

export default function LayoutResponsive({
  children,
}: {
  children: React.ReactNode;
}) {
  const searchParams = useSearchParams();
  const chatId = searchParams.get('chatId'); 

  const hiddenClass = chatId === null ? 'max-lg:hidden' : '';

  return (
    <div
      className={`${
        hiddenClass
      } xl:w-[calc(100%-302px)] lg:w-[calc(100%-250px)] md:ml-auto w-full`}
    >
      <div>{children}</div>
    </div>
  );
}
