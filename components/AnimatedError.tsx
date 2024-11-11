import { AnimatePresence, motion } from "framer-motion";
import React from "react";

interface AnimatedErrorProps {
  children: React.ReactNode;
  className?: string;
  isVisible: boolean; 
}

export const AnimatedError: React.FC<AnimatedErrorProps> = ({
  children,
  className,
  isVisible,
}) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.p
          className={`text-red-500 text-sm mt-1 ${className}`}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
          transition={{ duration: 0.5 }}
        >
          {children}
        </motion.p>
      )}
    </AnimatePresence>
  );
};
