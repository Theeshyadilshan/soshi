"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { useSidebarStore } from "@/store/useSideBarStore";

export default function VideoDescription({ description }: { description: string }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { isOpen } = useSidebarStore();

  const toggleExpanded = () => setIsExpanded(!isExpanded);

  const textVariants = {
    collapsed: {
      maxHeight: "75px",
      opacity: 0.7,
      overflow:'hidden', 
      transition: {
        duration: 0.3,
        ease: "easeInOut"
      }
    },
    expanded: {
      maxHeight: "150px", 
      opacity: 1,
      overflow:'auto', 
      transition: {
        duration: 0.5, 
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
        <div className={`relative ${isOpen ? 'max-w-[900px]' : 'max-w-[1000px]'}`}>
          <motion.div
            variants={textVariants}
            initial="collapsed"
            animate={isExpanded ? "expanded" : "collapsed"}
            className=" scrollbar-thumb-primary scrollbar-track-slate-300 scrollbar-thin pr-1"
          >
            <h1 className="text-sm">
              <div
                className="prose text-sm"
                dangerouslySetInnerHTML={{ __html: description }}
              />
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod neque quaerat accusantium, id nesciunt ad dicta odit facilis vel, nihil modi reiciendis veritatis fuga perspiciatis. Aspernatur eius odit voluptatem illo?
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod neque quaerat accusantium, id nesciunt ad dicta odit facilis vel, nihil modi reiciendis veritatis fuga perspiciatis. Aspernatur eius odit voluptatem illo?
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod neque quaerat accusantium, id nesciunt ad dicta odit facilis vel, nihil modi reiciendis veritatis fuga perspiciatis. Aspernatur eius odit voluptatem illo?
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod neque quaerat accusantium, id nesciunt ad dicta odit facilis vel, nihil modi reiciendis veritatis fuga perspiciatis. Aspernatur eius odit voluptatem illo?
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod neque quaerat accusantium, id nesciunt ad dicta odit facilis vel, nihil modi reiciendis veritatis fuga perspiciatis. Aspernatur eius odit voluptatem illo?
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod neque quaerat accusantium, id nesciunt ad dicta odit facilis vel, nihil modi reiciendis veritatis fuga perspiciatis. Aspernatur eius odit voluptatem illo?
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod neque quaerat accusantium, id nesciunt ad dicta odit facilis vel, nihil modi reiciendis veritatis fuga perspiciatis. Aspernatur eius odit voluptatem illo?
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod neque quaerat accusantium, id nesciunt ad dicta odit facilis vel, nihil modi reiciendis veritatis fuga perspiciatis. Aspernatur eius odit voluptatem illo?
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod neque quaerat accusantium, id nesciunt ad dicta odit facilis vel, nihil modi reiciendis veritatis fuga perspiciatis. Aspernatur eius odit voluptatem illo?
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod neque quaerat accusantium, id nesciunt ad dicta odit facilis vel, nihil modi reiciendis veritatis fuga perspiciatis. Aspernatur eius odit voluptatem illo?
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Quod neque quaerat accusantium, id nesciunt ad dicta odit facilis vel, nihil modi reiciendis veritatis fuga perspiciatis. Aspernatur eius odit voluptatem illo?
            </h1>
          </motion.div>
          {!isExpanded && (
            <div className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none" />
          )}
        </div>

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
