"use client";

import { PROFILE_IMG } from "@/lib/utils";
import { use, useEffect } from "react";
import { useSearchStore } from "@/store/useSearchStore";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { IoFilterSharp } from "react-icons/io5";
import { Checkbox } from "@/components/ui/checkbox";
import { useQueryStates } from "nuqs";
import UserCard from "../_components/UserCard";
import { useSession } from "next-auth/react";
import VideoCard from "../../_components/VideoCard";
import ShortCard from "@/components/ShortCard";
import PostCard from "../../posts/_components/PostCard";

export default function SearchPage({
  params: paramsPromise,
}: {
  params: Promise<{ query: string }>;
}) {
  const params = use(paramsPromise);
  const { fetchSearchData, searchResults, searchLoading } = useSearchStore();

  const [filters, setFilters] = useQueryStates({
    users: {
      defaultValue: true,
      parse: (value) => value === "true",
      serialize: String,
    },
    videos: {
      defaultValue: true,
      parse: (value) => value === "true",
      serialize: String,
    },
    shorts: {
      defaultValue: true,
      parse: (value) => value === "true",
      serialize: String,
    },
    posts: {
      defaultValue: true,
      parse: (value) => value === "true",
      serialize: String,
    },
  });
  const session = useSession();
  const currentUser = session.data?.user;
  useEffect(() => {
    if (params.query) {
      fetchSearchData(decodeURIComponent(params.query), filters);
    }
  }, [params.query, filters]);

  const handleFilterChange = (key: keyof typeof filters) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="mb-3">
      <div className="flex justify-end m-3 mr-7">
        <Popover>
          <PopoverTrigger asChild>
            <IoFilterSharp size={25} className="cursor-pointer" />
          </PopoverTrigger>
          <PopoverContent>
            {Object.entries(filters).map(([key, value]) => (
              <div key={key} className="flex items-center space-x-2 mb-2">
                <Checkbox
                  id={key}
                  checked={value}
                  onCheckedChange={() =>
                    handleFilterChange(key as keyof typeof filters)
                  }
                />
                <label htmlFor={key} className="capitalize">
                  {key}
                </label>
              </div>
            ))}
          </PopoverContent>
        </Popover>
      </div>

      {/* Loading State */}
      {searchLoading && (
        <div className="text-center mt-10 text-gray-500">Loading...</div>
      )}

      {/* Search Results */}
      {!searchLoading && (
        <div className="space-y-6 px-4">
          {(searchResults.users?.length ?? 0) > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-2 ml-1">Users</h2>
              <div className="lg:px-20 md:px-10 py-5 max-sm:px-5 max-md:px-7">
                {searchResults.users?.map((user) => (
                  <UserCard
                    key={user.id}
                    name={user.name}
                    id={user.id}
                    isFollowing={user?.followers.some(
                      (follower) =>
                        follower.followerId === Number(currentUser?.id)
                    )}
                  />
                ))}
              </div>
            </div>
          )}

          {(searchResults.videos?.length ?? 0) > 0 && (
            <div>
              <h2 className="text-xl font-semibold ml-1 mb-2">Videos</h2>
              <div className="grid grid-cols-4 my-5 mx-5 gap-5 max-xl:grid-cols-3 max-lg:grid-cols-2 max-md:grid-cols-1">
                {searchResults.videos?.map((video) => (
                  <VideoCard
                    key={video.id}
                    id={video.videoId}
                    createdAt={video.createdAt}
                    description={video.description}
                    name={video.user.name}
                    title={video.title}
                    isSearched
                    views={video.views}
                    profile={video.user.image ?? PROFILE_IMG}
                    thumbnail={video.thumbnail}
                    thumbnailKey={video.thumbnailKey}
                  />
                ))}
              </div>
            </div>
          )}

          {(searchResults.shorts?.length ?? 0) > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-2 ml-1 mt-5 ">Shorts</h2>
              <div className="flex flex-wrap gap-4 mx-4">
                {searchResults.shorts?.map((short) => (
                  <ShortCard
                    key={short.id}
                    thumbnail={short.thumbnail}
                    profile={short.user.image}
                    name={short.user.name}
                    views={short.views}
                    createdAt={short.createdAt}
                    description={short.description}
                    videoId={short.videoId}
                  />
                ))}
              </div>
            </div>
          )}

          {(searchResults.posts?.length ?? 0) > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-2 ml-1">Posts</h2>
              <div className="lg:px-20 md:px-10 py-5 max-sm:px-5 max-md:px-7">
                {searchResults.posts?.map((post) => (
                  <PostCard
                    ownerId={post.userId}
                    key={post.id}
                    postId={post.id}
                    name={post.user.name}
                    username={post.user.username}
                    description={post.description}
                    image={post.image}
                    profileImage={post.user.image}
                    likes={post.likes}
                    disLikes={post.disLikes}
                    isBlocked={post.isBlocked}
                    isSearched
                  />
                ))}
              </div>
            </div>
          )}

          {Object.values(searchResults).every(
            (arr) => !arr || arr.length === 0
          ) && (
            <div className="text-center text-gray-500">No results found.</div>
          )}
        </div>
      )}
    </div>
  );
}
