import { FaArrowUpLong } from "react-icons/fa6";

export default function UpButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="bg-primary-blue p-5 rounded-md cursor-pointer" onClick={onClick}>
      <FaArrowUpLong size={30} color="white" />
    </button>
  );
}
