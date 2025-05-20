import Image from "next/image";
import React from "react";
import VideoCard from "../../_components/VideoCard";
import CommentsSection from "./_components/CommentSection";
import VideoDetails from "./_components/VideoDetails";
import VideoDescription from "./_components/VideoDescription";
import VideoCardShimmer from "../../_components/VideoCardShimmer";
import {
  addAViewVideoById,
  getVideoById,
  retrieveUnique,
} from "@/actions/video";
import { PROFILE_IMG } from "@/lib/utils";
import VideoPlayer from "./_components/VideoPlayer";
import RecommendedVideos from "./_components/RecommendedVideos";
import VideoAction from "./_components/VideoAction";
import { useSession } from "next-auth/react";

export default async function VideoPage({
  params,
}: {
  params: Promise<{ videoId: string }>;
}) {
  const { videoId } = await params;

  const { video } = await getVideoById(videoId);
  const res = await retrieveUnique();
  console.log(res);

  if (!video) {
    return <h2 className="text-lg text-center font-bold">Video Not found</h2>;
  }

  return (
    <>
      <VideoAction
        videoId={videoId}
        title={video.title}
        description={video.description}
        thumbnail={video.thumbnail}
        thumbnailKey={video.thumbnailKey}
        ownerId={video.userId}
      />
      <div className="xl:flex mt-3 mb-7">
        <div className="xl:mx-7 w-full">
          <Image
            src={video.thumbnail}
            width={990}
            height={521}
            alt="video-temp"
            className="mx-auto"
          />
          {/* <VideoPlayer videoId={videoId}/> */}
          <VideoDetails
            title={video.title}
            views={video.views}
            profileImage={video.user.image ?? PROFILE_IMG}
            createdAt={video.createdAt}
            userName={video.user.name}
            videoId={videoId}
          />
          <VideoDescription description={video.description} />
          <CommentsSection isCommentOpen={true} videoId={videoId} />
        </div>
        <RecommendedVideos videoId={videoId} />
      </div>
    </>
  );
}
