import { AiFillDislike } from "react-icons/ai";
import { LikeDislike } from "./ShortPlayer";

export default function ShortDislikeButton({
  disLikes,
  toggleDisLike,
  userId,
}: {
  disLikes: LikeDislike;
  toggleDisLike: () => void;
  userId: number | null;
}) {
  const isDisliked = disLikes.some((dis) => dis.userId === userId);

  return (
    <div
      onClick={toggleDisLike}
      className={`flex items-center justify-center flex-col border  ${
        isDisliked ? "border-blue-600" : "border-black"
      } rounded-md max-[450px]:border-white cursor-pointer`}
    >
      <div className="m-2">
        <AiFillDislike
          size={25}
          className={isDisliked ? "text-blue-600" : "text-black max-[450px]:text-white"}
        />
      </div>
      <hr
        className={`h-[1.5px] w-full ${
          isDisliked ? "bg-blue-600" : "bg-black"
        } max-[450px]:bg-white`}
      />
      <div className={`m-2 ${isDisliked ? "text-blue-600" : "text-black max-[450px]:text-white"}`}>
        <h3>{disLikes.length}</h3>
      </div>
    </div>
  );
}
