import { Suggestions } from "@/types/searchTypes";
import Link from "next/link";
import React from "react";

export default function SuggestionsCard({
  suggestions,
  query,
  onClick,
}: {
  suggestions: Suggestions[];
  query: string;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className="absolute bg-white rounded-2xl overflow-hidden max-md:hidden md:w-[250px] lg:w-[387px] top-15 -left-1 shadow-lg border border-gray-100 transition-all duration-300"
    >
      <div className="p-3 border-b border-gray-100">
        <h2 className="text-base font-semibold text-gray-800">Suggestions</h2>
      </div>

      <div className="divide-y divide-gray-100">
        {suggestions.map((suggestion, index) => (
          <Link
            href={`/${suggestion.type}/${encodeURIComponent(suggestion.id)}`}
            key={index}
            className="block px-3 py-2 hover:bg-blue-50 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="text-gray-400 group-hover:text-blue-500">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-800 group-hover:text-blue-600 line-clamp-2">
                  {suggestion.name}
                </h3>
                <p className="text-xs text-gray-500 capitalize">
                  {suggestion.type}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <Link href={`/search/${encodeURIComponent(query)}`}>
        <div className="p-3 bg-gray-50 text-center">
          <div className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors">
            See all results
          </div>
        </div>
      </Link>
    </div>
  );
}
