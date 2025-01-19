import { cn } from "@/lib/utils";

interface CallButtonProps {
  onClick: () => void;
  icon: React.ElementType;
  className?: string; 
}

const CallButton: React.FC<CallButtonProps> = ({ onClick, icon: Icon, className }) => {
  return (
    <button
      className={cn("bg-[#D9D9D9] rounded-full p-[12px]", className)}
      onClick={onClick}
    >
      {Icon && <Icon size={30} />}
    </button>
  );
};

export default CallButton;
