import { MdInsertComment } from "react-icons/md";

export default function ShortCommentButton() {
  return (
    <div className="border border-black rounded-md cursor-pointer">
      <div className="flex items-center justify-center m-3">
        <MdInsertComment size={25} />
      </div>
    </div>
  );
}
