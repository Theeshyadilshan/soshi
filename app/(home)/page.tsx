"use client";
import { useSession } from "next-auth/react";
import VideoCard from "./_components/VideoCard";

export default function Home() {
  const { data: session, status } = useSession();
  console.log(session, status);

  return (
    <div className="grid grid-cols-4 my-5 mx-5 gap-5 max-xl:grid-cols-3 max-lg:grid-cols-2 max-md:grid-cols-1">
      {[1, 2, 3, 4, 5].map((key) => (
        <VideoCard key={key} id={key}/>
      ))}
    </div>
  );
}
