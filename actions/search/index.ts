"use server";

import prisma from "@/lib/prisma";
import { Filters, SearchResults, Suggestions } from "@/types/searchTypes";
import { htmlToText } from "html-to-text";

export const getSearchData = async (query: string, filters: Filters) => {
  const results: SearchResults = {};

  const noFiltersApplied =
    !filters.users && !filters.videos && !filters.shorts && !filters.posts;

  try {
    if (filters.users || noFiltersApplied) {
      const users = await prisma.user.findMany({
        where: {
          name: {
            contains: query,
            mode: "insensitive",
          },
        },
        include: { followers: true },
        take: 10,
      });
      results.users = users;
    }

    if (filters.videos || noFiltersApplied) {
      const videos = await prisma.video.findMany({
        where: {
          OR: [
            {
              title: {
                contains: query,
                mode: "insensitive",
              },
            },
            {
              description: {
                contains: query,
                mode: "insensitive",
              },
            },
          ],
          isUploading:false
        },
        include: { user: true },
        take: 10,
      });
      results.videos = videos;
    }

    if (filters.shorts || noFiltersApplied) {
      const shorts = await prisma.short.findMany({
        where: {
          description: {
            contains: query,
            mode: "insensitive",
          },
          isUploading:false
        },
        include: {
          user: true,
        },
        take: 10,
      });
      results.shorts = shorts;
    }

    if (filters.posts || noFiltersApplied) {
      const posts = await prisma.post.findMany({
        where: {
          description: {
            contains: query,
            mode: "insensitive",
          },
        },
        take: 10,
        include: {
          user: true,
          likes: true,
          disLikes: true,
        },
      });
      results.posts = posts;
    }

    return { success: true, results };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to fetch results" };
  }
};
export const getSearchSuggestions = async (query: string) => {
  const results: Suggestions[] = [];
  try {
    const users = await prisma.user.findMany({
      where: {
        name: {
          contains: query,
          mode: "insensitive",
        },
      },
      take: 2,
    });
    users.forEach((user) =>
      results.push({ id: user.id, name: user.name, type: "user" })
    );

    const videos = await prisma.video.findMany({
      where: {
        OR: [
          {
            title: {
              contains: query,
              mode: "insensitive",
            },
          },
          {
            description: {
              contains: query,
              mode: "insensitive",
            },
          },
        ],
        isUploading:false
      },
      take: 2,
    });
    videos.forEach((video) =>
      results.push({ id: video.videoId, name: video.title, type: "video" })
    );

    const shorts = await prisma.short.findMany({
      where: {
        description: {
          contains: query,
          mode: "insensitive",
        },
        isUploading:false
      },
      take: 2,
    });
    shorts.forEach((short) =>
      results.push({
        id: short.videoId,
        name: htmlToText(short.description),
        type: "shorts",
      })
    );

    const posts = await prisma.post.findMany({
      where: {
        description: {
          contains: query,
          mode: "insensitive",
        },
      },
      take: 2,
    });
    posts.forEach((post) =>
      results.push({ id: post.id, name: post.description, type: "posts" })
    );
    return { success: true, results };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to fetch results" };
  }
};
