import {
  UploadIcon as UploadRadixIcon,
  ArchiveIcon,
  VideoIcon,
} from "@radix-ui/react-icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export default function UploadIcon() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <div className="max-md:size-[40px] size-[50px] bg-secondary flex items-center justify-center rounded-lg cursor-pointer">
          <UploadRadixIcon className="size-5" />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="flex items-center gap-2">
          <div className="p-1 rounded-sm bg-[#A9DEF9]">
            <ArchiveIcon />
          </div>
          Short
        </DropdownMenuItem>
        <DropdownMenuItem className="flex items-center gap-2">
          <div className="p-1 rounded-sm bg-[#A9DEF9]">
            <VideoIcon />
          </div>
          Video
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
