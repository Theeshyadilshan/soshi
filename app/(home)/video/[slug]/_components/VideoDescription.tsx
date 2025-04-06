"use client";
import { useState } from "react";
import { motion } from "framer-motion";

export default function VideoDescription() {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpanded = () => setIsExpanded(!isExpanded);

  const textVariants = {
    collapsed: {
      height: "100px",
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: "easeInOut"
      }
    },
    expanded: {
      height: "auto",
      opacity: 1,
      transition: {
        duration: 0.3,
        ease: "easeInOut"
      }
    }
  };

  const buttonVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.2 }
  };

  return (
    <div className="mx-2">
      <div className="w-full bg-[#3B5D8F2B] rounded-lg p-2 my-3">
        {/* Container for text with gradient fade when collapsed */}
        <div className="relative max-w-[900px]">
          <motion.div
            variants={textVariants}
            initial="collapsed"
            animate={isExpanded ? "expanded" : "collapsed"}
            className="overflow-hidden"
          >
            <h1 className="text-sm">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Illo quidem
              quaerat placeat dolore, sapiente est molestias impedit inventore
              libero debitis quam totam iure, voluptatibus neque, eaque id optio
              magnam ratione. Lorem ipsum dolor sit amet consectetur adipisicing
              elit. Illo quidem quaerat placeat dolore, sapiente est molestias
              impedit inventore libero debitis quam totam iure, voluptatibus neque,
              eaque id optio magnam ratione. Lorem ipsum dolor sit amet consectetur
              adipisicing elit. Illo quidem quaerat placeat dolore, sapiente est
              molestias impedit inventore libero debitis quam totam iure,
              voluptatibus neque, eaque id optio magnam ratione. Lorem ipsum dolor
              sit amet consectetur adipisicing elit. Illo quidem quaerat placeat
              dolore, sapiente est molestias impedit inventore libero debitis quam
              totam iure, voluptatibus neque, eaque id optio magnam ratione.
            </h1>
          </motion.div>
          {/* Gradient overlay when collapsed */}
          {!isExpanded && (
            <div className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none" />
          )}
        </div>

        {/* Button container with proper spacing */}
        <div className="mt-2">
          <motion.button
            variants={buttonVariants}
            initial="initial"
            animate="animate"
            onClick={toggleExpanded}
            className="text-blue-600 hover:underline text-sm"
          >
            {isExpanded ? "...Less" : "...More"}
          </motion.button>
        </div>
      </div>
    </div>
  );
}