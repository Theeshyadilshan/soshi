import { cn } from "@/lib/utils";
import React from "react";

interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export default function PrimaryButton({
  children,
  className,
  ...props
}: PrimaryButtonProps) {
  return (
    <button {...props} className={cn(className, 'bg-primary font-bold text-white rounded-lg w-[183px] h-[53px]')}>
      {children}
    </button>
  );
}
