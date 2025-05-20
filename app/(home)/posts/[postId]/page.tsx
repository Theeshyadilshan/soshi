"use client";

import { use } from "react";
import { useQuery } from "@tanstack/react-query";
import PostCard from "../_components/PostCard";
import { getPostById } from "@/actions/posts";

export default function PostPage({
  params: paramsPromise,
}: {
  params: Promise<{ postId: string }>;
}) {
  const params = use(paramsPromise);
  const postId = Number(params.postId);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["post", postId],
    queryFn: async () => {
      const result = await getPostById(postId);
      if (!result.success) throw new Error("Post not found");
      return result.post;
    },
  });

  if (isLoading) {
    return <div className="text-center py-20">Loading...</div>;
  }

  if (isError || !data) {
    return (
      <div className="text-center py-20 text-red-500">Post not found.</div>
    );
  }

  const post = data;

  return (
    <div className="flex items-center justify-center overflow-hidden">
      <div className="lg:px-20 md:px-10 py-5 max-sm:px-5 max-md:px-7">
        <PostCard
          ownerId={post.userId}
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
          threeVertVisible
        />
      </div>
    </div>
  );
}
