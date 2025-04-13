import Image from "next/image";
import React from "react";
import VideoCard from "../../_components/VideoCard";
import CommentsSection from "./_components/CommentSection";
import VideoDetails from "./_components/VideoDetails";
import VideoDescription from "./_components/VideoDescription";
import VideoCardShimmer from "../../_components/VideoCardShimmer";
import { addAViewVideoById, getVideoById } from "@/actions/video";
import { PROFILE_IMG } from "@/lib/utils";
import VideoPlayer from "./_components/VideoPlayer";
import { searchSimilarVideos } from "@/lib/ai";


export default async function VideoPage({ params }: { params: Promise<{ videoId: string }> }) {
  const { videoId } = await params;
  // generateAndStore('2','hello world 2')
  const res=await searchSimilarVideos('hello world 2',2,1)
  const res2=await searchSimilarVideos('hello world 2',2,2)
  console.log('1',res,'2',res2);
  
  
  const { video } = await getVideoById(videoId);
  await addAViewVideoById(videoId)

  if (!video) {
    return <h2 className="text-lg text-center font-bold">Video Not found</h2>;
  }
  return (
    <div className="xl:flex my-7">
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
        <VideoDescription description={video.description}/>
        <CommentsSection isCommentOpen={true} videoId={videoId} />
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
