import { AiFillDislike } from "react-icons/ai";

export default function ShortDislikeButton() {
  return (
    <div className="flex items-center justify-center flex-col border border-black rounded-md max-[450px]:border-white cursor-pointer">
      <div className="m-2">
        <AiFillDislike size={25} />
      </div>
      <hr className="h-[1.5px] bg-black w-full max-[450px]:bg-white"></hr>
      <div className="m-2">
        <h3>568K</h3>
      </div>
    </div>
  );
}
