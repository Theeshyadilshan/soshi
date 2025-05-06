import { BsThreeDots } from "react-icons/bs";

export default function ShortMoreButton() {
  return (
    <div className="border border-black rounded-md cursor-pointer">
      <div className="flex items-center justify-center m-3">
        <BsThreeDots size={25} />
      </div>
    </div>
  );
}
