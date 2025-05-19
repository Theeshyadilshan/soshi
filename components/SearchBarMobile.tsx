"use client";
import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
import React, { useEffect, useRef, useState } from "react";
import SuggestionsCardMobile from "./SuggetionsCardMobile";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useSearchStore } from "@/store/useSearchStore";

export default function SearchBarMobile() {
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();

  const { fetchSearchSuggestions, searchSuggestions, searchLoading } =
    useSearchStore();
  const [query, setQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pathname.startsWith("/search/") && typeof params.query === "string") {
      setQuery(decodeURIComponent(params.query));
    } else {
      setQuery("");
    }
  }, [pathname, params.query]);
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuery = e.target.value;
    setQuery(newQuery);
    if (newQuery.trim() !== "") {
      fetchSearchSuggestions(newQuery);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const shouldShowSuggestions =
    query.trim() !== "" &&
    !searchLoading &&
    searchSuggestions.length > 0 &&
    showSuggestions;

  return (
    <div
      className="fixed top-20 left-1/2 transform -translate-x-1/2 w-[250px] md:hidden bg-white flex items-center py-3 px-4 rounded-lg gap-2 border-b-[6px] border-r-[6px] border-t-2 border-l-2 border-black"
      ref={containerRef}
    >
      <MagnifyingGlassIcon
        className="size-6 cursor-pointer text-[#B2B2B2]"
        style={{ stroke: "#B2B2B2", strokeWidth: 0.3 }}
        onClick={() => router.push(`/search/${encodeURIComponent(query)}`)}
      />
      <input
        type="text"
        className="outline-none w-full"
        placeholder="Search"
        value={query}
        onChange={handleInputChange}
        onClick={() => setShowSuggestions(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            router.push(`/search/${encodeURIComponent(query)}`);
          }
        }}
      />

      {shouldShowSuggestions && (
        <SuggestionsCardMobile
          suggestions={searchSuggestions}
          query={query}
          onClick={() => setShowSuggestions(false)}
        />
      )}
    </div>
  );
}

// import { MagnifyingGlassIcon } from "@radix-ui/react-icons";
// import React from "react";
// import SuggestionsCardMobile from "./SuggetionsCardMobile";

// export default function SearchBarMobile() {
//   return (
//     <div className="absolute top-20 md:hidden bg-white flex items-center py-3 px-4 rounded-lg gap-2 border-b-[6px] border-r-[6px] border-t-2 border-l-2 border-black">
//       <MagnifyingGlassIcon
//         className="size-6 cursor-pointer text-[#B2B2B2]"
//         style={{ stroke: "#B2B2B2", strokeWidth: 0.3 }}
//       />
//       <input type="text" className="outline-none w-full" placeholder="Search" />
//       <SuggestionsCardMobile />
//     </div>
//   );
// }
