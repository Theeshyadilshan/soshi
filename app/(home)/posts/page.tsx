import { FaImage } from "react-icons/fa6";

export default function Postpage() {
  return (
    <div className="lg:px-20 md:px-10 py-5 max-sm:px-5 max-md:px-7">
      <div className="bg-[#E7E7E7]  px-5 py-5 rounded-lg">
        <div className="flex items-center mb-3 justify-between">
          <button className="flex gap-2 items-center hover:bg-hoverBlue p-1 duration-300 rounded-sm">
            <div className="p-1 bg-cusBlue rounded-sm">
              <FaImage />
            </div>
            <h4 className="text-[12px]">Upload Image</h4>
          </button>
          <button className=" bg-cusBlue px-2 py-1 rounded-sm text-sm font-medium">
            Post
          </button>
        </div>

        <textarea
          name=""
          id=""
          rows={3}
          className="w-full resize-none rounded-lg border-black border-b-[3px] border-r-[3px] p-2 placeholder:text-[12.5px]"
          placeholder="✎ Write something here..."
        ></textarea>
      </div>
    </div>
  );
}
