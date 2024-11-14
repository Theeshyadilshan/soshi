"use client";
import { usePostStore } from "@/store/usePostStore";
import React, { useEffect } from "react";
import PostCard from "./PostCard";

export default function AllPosts() {
  const { loading, posts, error, fetchPosts } = usePostStore();
  useEffect(() => {
    fetchPosts();
  }, []);
  console.log(posts);

  return (
    <div className="my-5">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          description={post.description}
          image={post.image}
          name={post.user.name}
          username={post.user.username}
          profileImage={post.user.image}
        />
      ))}

    </div>
  );
}
