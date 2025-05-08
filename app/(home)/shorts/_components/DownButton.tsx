import { FaArrowDownLong} from "react-icons/fa6";

export default function DowbButton({ onClick }: { onClick: () => void }) {
  return (
    <button className="bg-primary-blue p-5 rounded-md cursor-pointer" onClick={onClick}>
      <FaArrowDownLong size={30} color="white"/>
    </button>
  )
}
