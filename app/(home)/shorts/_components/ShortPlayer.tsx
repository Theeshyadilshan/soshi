"use client";
import React, { useRef, useState, useEffect } from "react";
import ShortLikeButton from "./ShortLikeButton";
import ShortDislikeButton from "./ShortDislikeButton";
import ShortCommentButton from "./ShortCommentButton";
import ShortMoreButton from "./ShortMoreButton";
import { useShortUploadStore } from "@/store/useShortStore";
import { useSession } from "next-auth/react";
import ReactPlayer from "react-player";
import type ReactPlayerType from "react-player";
import { toggleshortDisLike, toggleshortLike } from "@/actions/short";
import { useAuthDialogStore } from "@/store/useAuthDialogStore";

export type LikeDislike = {
  id: number;
  videoId: string;
  userId: number;
}[];

export default function ShortPlayer({
  thumbnail,
  description,
  likes,
  disLikes,
  videoId,
  playing,
  togglePaused,
  ownerId,
  isSearched = false,
  threeVertVisible = false,
}: {
  thumbnail: string;
  description: string;
  likes: LikeDislike;
  disLikes: LikeDislike;
  videoId: string;
  ownerId: number;
  playing: boolean;
  isSearched?: boolean;
  threeVertVisible?: boolean;
  togglePaused: () => void;
}) {
  console.log(playing);

  const [showFull, setShowFull] = useState(false);
  const { toggleLike, toggleDisLike } = useShortUploadStore();
  const { data } = useSession();
  const userId = data?.user?.id;
  const toggleShow = () => setShowFull((prev) => !prev);

  const handleToggleDisLike = () => {
    if (userId) toggleDisLike(videoId, Number(userId));
  };

  const handleToggleLike = () => {
    if (userId) toggleLike(videoId, Number(userId));
  };
  const [localLikes, setLocalLikes] = useState<LikeDislike>(likes);
  const [localDislikes, setLocalDislikes] = useState<LikeDislike>(disLikes);

  const hasLiked = localLikes.some((l) => l.userId === Number(userId));
  const hasDisliked = localDislikes.some((d) => d.userId === Number(userId));

  const handleLocalToggleLike = async () => {
    if (!userId) return;

    if (hasLiked) {
      setLocalLikes((prev) => prev.filter((l) => l.userId !== Number(userId)));
    } else {
      setLocalLikes((prev) => [
        ...prev,
        { id: Date.now(), videoId, userId: Number(userId) },
      ]);
      // Optional: Remove dislike if liked
      setLocalDislikes((prev) =>
        prev.filter((d) => d.userId !== Number(userId))
      );
    }
    await toggleshortLike(videoId);
  };

  const handleLocalToggleDisLike = async () => {
    if (!userId) return;

    if (hasDisliked) {
      setLocalDislikes((prev) =>
        prev.filter((d) => d.userId !== Number(userId))
      );
    } else {
      setLocalDislikes((prev) => [
        ...prev,
        { id: Date.now(), videoId, userId: Number(userId) },
      ]);
      // Optional: Remove like if disliked
      setLocalLikes((prev) => prev.filter((l) => l.userId !== Number(userId)));
    }
    await toggleshortDisLike(videoId);
  };

  // ReactPlayer uses its own API, not the standard HTML5 video API
  const playerRef = useRef<ReactPlayerType>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const [hasError, setHasError] = useState<string | null>(null);
  const [videoWidth, setVideoWidth] = useState(0);
  const [videoHeight, setVideoHeight] = useState(0);
  const [isReady, setIsReady] = useState(false);

  const handlePlayerReady = () => {
    setIsReady(true);

    if (playerRef.current) {
      const player = playerRef.current.getInternalPlayer() as HTMLVideoElement;
      if (player) {
        setVideoWidth(player.videoWidth);
        setVideoHeight(player.videoHeight);

        player.addEventListener("loadedmetadata", () => {
          setVideoWidth(player.videoWidth);
          setVideoHeight(player.videoHeight);
        });
      }
    }

    if (playerContainerRef.current) {
      const rect = playerContainerRef.current.getBoundingClientRect();
      setVideoWidth(rect.width);
      setVideoHeight(rect.height);
    }
  };

  // Added state to track if we're on mobile
  const [isMobile, setIsMobile] = useState(false);

  // Update dimensions and check for mobile on resize
  useEffect(() => {
    const handleResize = () => {
      if (playerContainerRef.current) {
        const rect = playerContainerRef.current.getBoundingClientRect();
        setVideoWidth(rect.width);
      }

      // Check if we're on mobile
      const mobile = window.innerWidth < 450; // Standard mobile breakpoint
      setIsMobile(mobile);
    };

    // Initial check and setup resize listener
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // const togglePlayPause = () => {
  //   setPlaying(!playing);
  // };
  const session = useSession();
  const user = session.data?.user;
  const isAdmin = user?.isAdmin;
  const isOwner = Number(user?.id) === ownerId;
  const { openDialog } = useAuthDialogStore();

  return (
    <div className="flex items-center gap-3">
      <div
        className="bg-black flex items-center relative"
        style={{
          height: isMobile ? "90svh" : "",
          maxWidth: isMobile ? "100vw" : "305px",
          maxHeight: isMobile
            ? "100vh"
            : videoHeight
            ? `${videoHeight}px`
            : "509px",
        }}
      >
        <div
          ref={playerContainerRef}
          className="w-full bg-black relative flex items-center overflow-hidden"
          onClick={togglePaused}
          style={{
            height: isMobile ? "90svh" : "",
          }}
        >
          {hasError ? (
            <div
              className="flex items-center justify-center"
              style={{
                height: isMobile ? "90svh" : "509px",
                width: isMobile ? "100vw" : "305px",
              }}
            >
              <div className="text-white text-center">
                <div className="mb-4">
                  {/* Processing spinner */}
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                </div>
                <p className="text-lg mb-2">{hasError}</p>
                <p className="text-sm opacity-75 mb-4">
                  Please wait while we prepare your video...
                </p>
              </div>
            </div>
          ) : (
            <ReactPlayer
              ref={playerRef}
              url={`https://vz-25a24807-b44.b-cdn.net/${videoId}/playlist.m3u8`}
              loop
              playing={playing}
              controls={false}
              width={isMobile ? "100vw" : "100%"}
              height={isMobile ? "" : "509px"}
              // onError={(e) => {
              //   console.error("Video playback error:", e);
              //   setHasError(true);
              // }}
              onReady={handlePlayerReady}
              onError={(e,g,x) => {
                console.log(e,g,x);
                
                if (e === "hlsError") setHasError("Video is Processing");
              }}
              // onPlay={() => setPlaying(true)}
              // onPause={() => setPlaying(false)}
              config={{
                file: {
                  forceHLS: true,
                  hlsOptions: {
                    enableWorker: true,
                  },
                },
              }}
            />
          )}

          <div
            className={`absolute bottom-0 overflow-auto scrollbar-none`}
            style={{
              width: isMobile
                ? "100vw"
                : videoWidth
                ? `${videoWidth}px`
                : "305px",
              maxHeight: videoHeight ? `${videoHeight}px` : "509px",
            }}
          >
            <div className="bg-gradient-to-t from-black/80 to-transparent p-2 rounded-md text-white">
              <div className="text-xs prose mb-2 ml-2">
                <div
                  dangerouslySetInnerHTML={{
                    __html: showFull
                      ? description
                      : `${description.slice(0, 100)}${
                          description.length > 100 ? "..." : ""
                        }`,
                  }}
                />
                {description.length > 100 && (
                  <button
                    onClick={toggleShow}
                    className="text-xs font-bold mt-1 cursor-pointer"
                  >
                    {showFull ? "Show less" : "Show more"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      {!hasError && (
        <div className="flex flex-col gap-3 max-[450px]:absolute max-[450px]:text-white right-2">
          <ShortLikeButton
            likes={isSearched ? localLikes : likes}
            toggleLike={
              user
                ? isSearched
                  ? handleLocalToggleLike
                  : handleToggleLike
                : openDialog
            }
            userId={userId ? Number(userId) : null}
          />
          <ShortDislikeButton
            disLikes={isSearched ? localDislikes : disLikes}
            toggleDisLike={
              user
                ? isSearched
                  ? handleLocalToggleDisLike
                  : handleToggleDisLike
                : openDialog
            }
            userId={userId ? Number(userId) : null}
          />

          <ShortCommentButton videoId={videoId} />

          {threeVertVisible && (isAdmin || isOwner) && (
            <ShortMoreButton
              description={description}
              videoId={videoId}
              isSearched={isSearched}
              renderEdit={isOwner}
            />
          )}
        </div>
      )}
    </div>
  );
}
