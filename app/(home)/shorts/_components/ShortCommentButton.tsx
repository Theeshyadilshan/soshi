import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { MdInsertComment } from "react-icons/md";
import CommentsSection from "./CommentSection";

export default function ShortCommentButton() {
  return (
    <div className="border border-black rounded-md cursor-pointer max-[450px]:border-white">
      <Drawer>
        <DrawerTrigger>
          <div className="flex items-center justify-center m-3">
            <MdInsertComment size={25} />
          </div>
        </DrawerTrigger>
        <DrawerContent className="h-[80vh] px-5 max-sm:px-2">
          <DrawerTitle />
          <CommentsSection postId={3} />
        </DrawerContent>
      </Drawer>
    </div>
  );
}
