import { AiFillLike } from "react-icons/ai";
import { LikeDislike } from "./ShortPlayer";
import { useShortUploadStore } from "@/store/useShortStore";

export default function ShortLikeButton({
  likes,
  toggleLike,
  userId,
}: {
  likes: LikeDislike;
  toggleLike: () => void;
  userId: number | null;
}) {
  const isLiked = likes.some((dis) => dis.userId === userId);

  return (
    <div
      onClick={toggleLike}
      className={`flex items-center justify-center flex-col border  ${
        isLiked ? "border-blue-600" : "border-black"
      } rounded-md max-[450px]:border-white cursor-pointer`}
    >
      <div className="m-2">
        <AiFillLike
          size={25}
          className={isLiked ? "text-blue-600" : "text-black max-[450px]:text-white"}
        />
      </div>
      <hr
        className={`h-[1.5px] w-full ${
          isLiked ? "bg-blue-600" : "bg-black"
        } max-[450px]:bg-white`}
      />
      <div className={`m-2 ${isLiked ? "text-blue-600" : "text-black max-[450px]:text-white"}`}>
        <h3>{likes.length}</h3>
      </div>
    </div>
  );
}
