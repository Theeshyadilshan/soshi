import React from "react";
import CreatePostForm from "./_components/CreatePostForm";
import PostCard from "./_components/PostCard";
import AllPosts from "./_components/AllPosts";

export default function page() {
  return (
    <div className="lg:px-20 md:px-10 py-5 max-sm:px-5 max-md:px-7">
      <CreatePostForm />
      <AllPosts />
    </div>
  );
}
