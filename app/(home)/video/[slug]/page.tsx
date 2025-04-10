import Image from "next/image";
import React from "react";
import VideoCard from "../../_components/VideoCard";
import CommentsSection from "./_components/CommentSection";
import VideoDetails from "./_components/VideoDetails";
import VideoDescription from "./_components/VideoDescription";
import VideoCardShimmer from "../../_components/VideoCardShimmer";
import { getVideoById } from "@/actions/video";
import { PROFILE_IMG } from "@/lib/utils";

export default async function VideoPage({
  params,
}: {
  params: { videoId: string };
}) {
  const { video } = await getVideoById(params.videoId);
  if (!video) {
    return <h2 className="text-lg text-center font-bold">Video Not found</h2>;
  }
  return (
    <div className="xl:flex my-7">
      <div className="xl:mx-7">
        <Image
          src={video.thumbnail}
          width={990}
          height={521}
          alt="video-temp"
          className="mx-auto"
        />
        <VideoDetails
          title={video.title}
          views={video.views}
          profileImage={video.user.image ?? PROFILE_IMG}
          createdAt={video.createdAt}
          userName={video.user.name}
        />
        <VideoDescription description={video.description}/>
        <CommentsSection isCommentOpen={true} postId={4} />
      </div>
      <div className="pr-3 max-xl:pl-3 mt-3 max-w-[500px] mx-auto ">
        {[1, 2, 3, 4, 5].map((key) => (
          <div className="mb-3">
            <VideoCardShimmer key={key} />
          </div>
        ))}
      </div>
    </div>
  );
}
