import { MagnifyingGlassIcon } from "@radix-ui/react-icons";

export default function ChatSearch() {
  return (
    <div className="flex items-center gap-2 border border-black bg-white rounded-lg py-1 px-2 border-b-4 border-r-4">
      <MagnifyingGlassIcon className="size-5 font-bold text-[#B2B2B2]" />
      <input
        type="text"
        placeholder="Search"
        className="outline-none placeholder:text-[#B2B2B2] w-full mr-2"
      />
    </div>
  );
}
