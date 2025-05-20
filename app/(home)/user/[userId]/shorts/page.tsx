"use client";

import { getUsersShorts } from "@/actions/short";
import ShortCard from "@/components/ShortCard";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export default function page() {
  const params = useParams();
  const userId = parseInt(params.userId as string);

  const { data, isLoading, error } = useQuery({
    queryKey: ["usersShorts", userId],
    queryFn: () => getUsersShorts(userId),
    enabled: !isNaN(userId),
  });

  if (isLoading)
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );

  if (error || !data?.success)
    return (
      <div className="p-4 text-red-500 text-center">
        Failed to load videos. {data?.error || (error as Error)?.message}
      </div>
    );

  return (
    <div className="mt-10 ">
      <div className="mx-auto max-w-[1100px] px-4">
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
          {data.shorts.map((short) => (
            <ShortCard
              key={short.videoId}
              videoId={short.videoId}
              thumbnail={short.thumbnail}
              profile={short.user.image}
              name={short.user.name}
              views={short.views}
              createdAt={short.createdAt}
              description={short.description}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
