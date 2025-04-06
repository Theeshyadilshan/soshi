import Image from "next/image";
import React from "react";
import VideoCard from "../../_components/VideoCard";
import CommentsSection from "./_components/CommentSection";
import VideoDetails from "./_components/VideoDetails";
import VideoDescription from "./_components/VideoDescription";

export default function VideoPage() {
  return (
    <div className="xl:flex my-7">
      <div className="xl:mx-7">
        <Image
          src={"/assets/video-temp.png"}
          width={990}
          height={521}
          alt="video-temp"
          className="mx-auto"
        />
        <VideoDetails />
        <VideoDescription/>
        <CommentsSection isCommentOpen={true} postId={4} />
      </div>
      <div className="pr-3 max-xl:pl-3 mt-3 max-w-[500px] mx-auto ">
        {[1, 2, 3, 4, 5].map((key) => (
          <div className="mb-3">
            <VideoCard key={key} id={key} />
          </div>
        ))}
      </div>
    </div>
  );
}
