import { formatDateFromNow } from "@/lib/utils";
import Image from "next/image";
import { PROFILE_IMG } from "@/lib/utils";
import Link from "next/link";
import ResponsiveShortImage from "./ResponsiveShortImage";

// Define prop types
interface ShortCardProps {
  videoId: string;
  thumbnail: string; // URL for the thumbnail image
  profile: string | null; // URL for the profile image
  name: string; // Creator's name
  views: number; // View count
  createdAt: Date; // Time since publishing
  description: string; // Short description text
}

export default function ShortCard({
  videoId,
  thumbnail,
  profile,
  name,
  views,
  createdAt,
  description,
}: ShortCardProps) {
  const timeAgo = formatDateFromNow(createdAt);
  return (
    <Link
      href={`/shorts/${videoId}`}
      className="rounded-lg overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow duration-300 w-[250px] mb-4 mx-auto"
    >
      <div className="relative h-[350px] w-full bg-gray-100">
        {thumbnail ? (
          // <Image
          //   src={thumbnail}
          //   fill
          //   className="object-contain bg-black"
          //   alt="Short video thumbnail"
          // />
          <ResponsiveShortImage src={thumbnail} alt={"Short video thumbnail"} />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <span className="text-gray-400">No thumbnail</span>
          </div>
        )}

        <div className="absolute bottom-2 right-2 bg-black bg-opacity-70 text-white text-xs px-1.5 py-0.5 rounded">
          Short
        </div>
        {description && (
          <div
            className="prose text-xs text-white line-clamp-3 absolute left-2 bottom-2 max-w-[127px] "
            dangerouslySetInnerHTML={{ __html: description }}
          />
        )}
      </div>

      {/* Content Info */}
      <div className="p-3">
        {/* Description - if available */}

        {/* Profile info row */}
        <div className="flex gap-2.5 items-start">
          {/* Profile image */}
          <div className="flex-shrink-0 rounded-full overflow-hidden">
            <Image
              src={profile ?? PROFILE_IMG}
              className="w-[40px] h-[40px] rounded-full object-cover"
              width={40}
              height={40}
              alt={`${name}'s profile`}
            />
          </div>

          {/* Name and stats */}
          <div className="flex-grow">
            <h5 className="text-sm font-medium line-clamp-1">
              {name || "Anonymous"}
            </h5>
            <div className="flex gap-1 items-center text-xs text-gray-500">
              <span>{views.toLocaleString()} views</span>
              <span className="text-[8px] mx-0.5">•</span>
              <span>{timeAgo}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
