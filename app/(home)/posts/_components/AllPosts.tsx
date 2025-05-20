"use client";
import { usePostStore } from "@/store/usePostStore";
import React, { useEffect } from "react";
import PostCard from "./PostCard";
import { AnimatedError } from "@/components/AnimatedError";

export default function AllPosts() {
  const { loading, posts, error, fetchPosts } = usePostStore();
  useEffect(() => {
    fetchPosts();
  }, []);
  return (
    <div className="my-5">
      {posts.map((post) => (
        <PostCard
          ownerId={post.userId}
          key={post.id}
          description={post.description}
          image={post.image}
          name={post.user.name}
          username={post.user.username}
          profileImage={post.user.image}
          likes={post.likes}
          disLikes={post.disLikes}
          postId={post.id}
          isBlocked={post.isBlocked}
        />
      ))}
      <AnimatedError isVisible={!!error}>{error}</AnimatedError>
    </div>
  );
}
