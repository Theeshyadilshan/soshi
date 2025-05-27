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
      className="absolute bg-white rounded-2xl overflow-auto md:hidden max-h-[300px]  w-full top-15 -left-1 shadow-lg border border-gray-100 transition-all duration-300"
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

// import Link from "next/link";
// import React from "react";

// export default function SuggestionsCardMobile() {
//   const suggestions = [
//     { id: 1, text: "iPhone 14 Pro" },
//     { id: 2, text: "iPhone 13 Mini" },
//     { id: 3, text: "iPhone SE" },
//     { id: 4, text: "iPhone Cases" },
//   ];

//   return (
//     <div className="absolute bg-white rounded-2xl overflow-hidden md:hidden w-[272px] top-15 -left-1 shadow-lg border border-gray-100 transition-all duration-300">
//       <div className="p-4 border-b border-gray-100">
//         <h2 className="text-lg font-semibold text-gray-800">Suggestions</h2>
//       </div>

//       <div className="divide-y divide-gray-100">
//         {suggestions.map((suggestion) => (
//           <Link
//             href={`/search?q=${encodeURIComponent(suggestion.text)}`}
//             key={suggestion.id}
//           >
//             <div className="px-4 py-3 hover:bg-blue-50 transition-colors duration-200 cursor-pointer group">
//               <div className="flex items-center">
//                 <div className="text-gray-400 mr-3 group-hover:text-blue-500">
//                   <svg
//                     xmlns="http://www.w3.org/2000/svg"
//                     className="h-4 w-4"
//                     fill="none"
//                     viewBox="0 0 24 24"
//                     stroke="currentColor"
//                   >
//                     <path
//                       strokeLinecap="round"
//                       strokeLinejoin="round"
//                       strokeWidth={2}
//                       d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
//                     />
//                   </svg>
//                 </div>
//                 <h3 className="text-sm text-gray-700 group-hover:text-blue-600">
//                   {suggestion.text}
//                 </h3>
//               </div>
//             </div>
//           </Link>
//         ))}
//       </div>

//       <div className="p-3 bg-gray-50 text-center">
//         <button className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors">
//           See all results
//         </button>
//       </div>
//     </div>
//   );
// }
