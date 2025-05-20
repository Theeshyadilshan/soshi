import React from "react";
import CreatePostForm from "./_components/CreatePostForm";
import PostCard from "./_components/PostCard";
import AllPosts from "./_components/AllPosts";
import { getSession } from "next-auth/react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export default async function page() {
  const session = await getServerSession(authOptions);

  return (
    <div className="lg:px-20 md:px-10 py-5 max-sm:px-5 max-md:px-7">
      {session?.user && <CreatePostForm />}
      <AllPosts />
    </div>
  );
}
