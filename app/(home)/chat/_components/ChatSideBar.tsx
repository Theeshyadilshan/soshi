import ChatSearch from "./ChatSearch";
import UserTile from "./UserTile";

export default function ChatSideBar() {
  return (
    <div className="w-[302px] bg-[#FCFCFC] fixed ">
      <div className="p-3">
        <ChatSearch />
      </div>
      <div className="h-[77vh] overflow-y-auto mt-1">
        {[1, 2, 3, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5].map((key,index) => (
          <UserTile key={index}/>
        ))}
      </div>
    </div>
  );
}
