"use client";

import { getUsersPosts } from "@/actions/posts";
import PostCard from "@/app/(home)/posts/_components/PostCard";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";

export default function page() {
  const params = useParams();
  const userId = parseInt(params.userId as string);

  const { data, isLoading, error } = useQuery({
    queryKey: ["usersPosts", userId],
    queryFn: () => getUsersPosts(userId),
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
      <div className="lg:px-20 md:px-10 py-5 max-sm:px-5 max-md:px-7">
        {data.posts.map((post) => (
          <PostCard
            ownerId={post.userId}
            key={post.id}
            postId={post.id}
            name={post.user.name}
            username={post.user.username}
            description={post.description}
            image={post.image}
            profileImage={post.user.image}
            likes={post.likes}
            disLikes={post.disLikes}
            isBlocked={post.isBlocked}
            isSearched
          />
        ))}
      </div>
    </div>
  );
}
