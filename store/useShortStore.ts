import { create } from "zustand";
import {
  deleteshort,
  getLikesAndDislikesshortById,
  getProcessingshort,
  getshorts,
  toggleshortDisLike,
  toggleshortLike,
  updateshort,
  uploadshort,
} from "@/actions/short";
import { Prisma } from "@prisma/client";

type shortWithUser = Prisma.ShortGetPayload<{
  include: {
    user: {
      select: {
        name: true;
        image: true;
      };
    };
    likes: true;
    disLikes: true;
  };
}>;
interface shortLikeDislike {
  id: number;
  videoId: string;
  userId: number;
}

interface ShortUploadState {
  shortFile: File | null;
  shortUrl: string | null;
  thumbnailFile: File | null;
  thumbnailUrl: string | null;
  shortTitle: string | null;
  processingLoading: boolean;
  shortDataLoading: boolean;
  uploadStatus: string | null;
  setshortFile: (file: File | null) => void;
  setThumbnailFile: (file: File | null) => void;
  clearshort: () => void;
  clearshorts: () => void;
  clearThumbnail: () => void;
  upload: (formData: FormData) => Promise<void>;
  getProcessingshortDetails: () => Promise<void>;
  resetshortProcessing: () => void;
  setshortTitle: (title: string) => void;
  shorts: shortWithUser[];
  fetchshorts: (page: number, limit: number) => Promise<void>;
  totalItems: number | null;
  totalPages: number | null;
  currentPage: number;
  getshortLikesAndDisLikes: (videoId: string) => Promise<void>;
  shortLikes: shortLikeDislike[];
  shortDisLikes: shortLikeDislike[];
  shortLikeDislikesLoading: boolean;
  toggleLike: (videoId: string, userId: number) => Promise<void>;
  toggleDisLike: (videoId: string, userId: number) => Promise<void>;
  shortRecommendations: shortWithUser[];
  shortRecommendationsLoading: boolean;
  deleteshort: (videoId: string) => Promise<void>;
  updateshortLoading: boolean;
  updateshort: (videoId: string, formData: FormData) => Promise<void>;
}

export const useShortUploadStore = create<ShortUploadState>((set, get) => ({
  totalItems: null,
  totalPages: null,
  currentPage: 0,
  updateshortLoading: false,
  shortFile: null,
  shortUrl: null,
  shortTitle: null,
  thumbnailFile: null,
  thumbnailUrl: null,
  processingLoading: false,
  shortDataLoading: false,
  uploadStatus: null,
  shortLikeDislikesLoading: false,
  shortRecommendationsLoading: false,
  shortRecommendations: [],
  shorts: [],
  shortLikes: [],
  shortDisLikes: [],
  fetchshorts: async (page, limit) => {
    set({ shortDataLoading: true });
    const res = await getshorts(page, limit);
    console.log(res);

    if (res.success && res.shorts) {
      set((prev) => ({
        totalItems: res.totalItems,
        totalPages: res.totalPages,
        currentPage: res.currentPage,
        shorts: page === 1 ? res.shorts : [...prev.shorts, ...res.shorts],
      }));
    }
    set({ shortDataLoading: false });
  },
  setshortFile: (file) => {
    const { shortUrl } = get();
    if (shortUrl) {
      URL.revokeObjectURL(shortUrl);
    }
    set({
      shortFile: file,
      shortUrl: file ? URL.createObjectURL(file) : null,
      uploadStatus: null,
    });
  },

  setThumbnailFile: (file) => {
    const { thumbnailUrl } = get();
    if (thumbnailUrl) {
      URL.revokeObjectURL(thumbnailUrl);
    }
    set({
      thumbnailFile: file,
      thumbnailUrl: file ? URL.createObjectURL(file) : null,
    });
  },

  clearshort: () => {
    const { shortUrl } = get();
    if (shortUrl) {
      URL.revokeObjectURL(shortUrl);
    }
    set({ shortFile: null, shortUrl: null, uploadStatus: null });
  },

  clearThumbnail: () => {
    const { thumbnailUrl } = get();
    if (thumbnailUrl) {
      URL.revokeObjectURL(thumbnailUrl);
    }
    set({ thumbnailFile: null, thumbnailUrl: null });
  },

  upload: async (formData: FormData) => {
    const { shortFile } = get();
    if (!shortFile) {
      set({ uploadStatus: "No short file selected" });
      return;
    }

    set({ processingLoading: true, uploadStatus: null });

    try {
      const response = await uploadshort(formData);
      set({
        processingLoading: false,
        shortFile: null,
        shortUrl: null,
        thumbnailFile: null,
        thumbnailUrl: null,
        shortTitle: null,
      });
      if (!response.success) {
        set({ uploadStatus: `Error: ${response.error || "Unknown error"}` });
      }
    } catch (error) {
      set({
        uploadStatus: `Error: ${
          error instanceof Error ? error.message : "Unknown error"
        }`,
      });
    }
  },
  getProcessingshortDetails: async () => {
    const shortRes = await getProcessingshort();
    set({
      shortDataLoading: false,
    });
    if (shortRes.short) {
      set({
        thumbnailUrl: shortRes.short.thumbnail,
        processingLoading: shortRes.short.isUploading,
      });
    }
  },
  resetshortProcessing: () => {
    set({
      processingLoading: false,
      shortFile: null,
      shortUrl: null,
      thumbnailFile: null,
      thumbnailUrl: null,
      shortTitle: null,
    });
  },
  setshortTitle: (title) => {
    set({ shortTitle: title });
  },
  getshortLikesAndDisLikes: async (videoId) => {
    set({ shortLikeDislikesLoading: true });
    const res = await getLikesAndDislikesshortById(videoId);
    if (res.success) {
      set({ shortLikes: res.data?.likes, shortDisLikes: res.data?.disLikes });
    }
    set({ shortLikeDislikesLoading: false });
  },
  toggleLike: async (videoId: string, userId: number) => {
    const { shorts } = get();

    const previousShorts = [...shorts];

    const updatedShorts = shorts.map((short) => {
      if (short.videoId !== videoId) return short;

      const isLiked = short.likes.some((like) => like.userId === userId);
      const isDisLiked = short.disLikes.some((dis) => dis.userId === userId);

      let newLikes = [...short.likes];
      let newDisLikes = [...short.disLikes];

      if (isLiked) {
        newLikes = newLikes.filter((like) => like.userId !== userId);
      } else {
        if (isDisLiked) {
          newDisLikes = newDisLikes.filter((dis) => dis.userId !== userId);
        }
        newLikes.push({
          id: Date.now(),
          userId,
          videoId,
        });
      }

      return {
        ...short,
        likes: newLikes,
        disLikes: newDisLikes,
      };
    });

    set({ shorts: updatedShorts });

    const res = await toggleshortLike(videoId);

    if (!res.success) {
      set({ shorts: previousShorts });
    }
  },

  toggleDisLike: async (videoId: string, userId: number) => {
    const { shorts } = get();

    const previousShorts = [...shorts];

    const updatedShorts = shorts.map((short) => {
      if (short.videoId !== videoId) return short;

      const isLiked = short.likes.some((like) => like.userId === userId);
      const isDisLiked = short.disLikes.some((dis) => dis.userId === userId);

      let newLikes = [...short.likes];
      let newDisLikes = [...short.disLikes];

      if (isDisLiked) {
        newDisLikes = newDisLikes.filter((dis) => dis.userId !== userId);
      } else {
        if (isLiked) {
          newLikes = newLikes.filter((like) => like.userId !== userId);
        }
        newDisLikes.push({
          id: Date.now(),
          userId,
          videoId,
        });
      }

      return {
        ...short,
        likes: newLikes,
        disLikes: newDisLikes,
      };
    });

    set({ shorts: updatedShorts });

    const res = await toggleshortDisLike(videoId);

    if (!res.success) {
      set({ shorts: previousShorts });
    }
  },

  clearshorts: () => {
    set({ shorts: [] });
  },
  deleteshort: async (videoId: string) => {
    const { shorts } = get();
    const updatedshorts = shorts.filter((short) => short.videoId !== videoId);
    set({ shorts: updatedshorts });

    try {
      const res = await deleteshort(videoId);
      if (!res.success) {
        set({ shorts });
      }
    } catch (error) {
      set({ shorts });
    }
  },
  updateshort: async (videoId: string, formData: FormData) => {
    set({ updateshortLoading: true });

    const { shorts } = get();

    try {
      const res = await updateshort(videoId, formData);

      if (res.success) {
        const updatedshorts = shorts.map((short) =>
          short.videoId === videoId
            ? {
                ...short,
                description: res.updatedshort!.description,
              }
            : short
        );
        set({ shorts: updatedshorts });
      }
    } catch (error) {
      console.error("Update short failed:", error);
    } finally {
      set({ updateshortLoading: false });
    }
  },
}));
