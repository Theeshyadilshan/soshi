import { create } from "zustand";
import {
  deleteVideo,
  getLikesAndDislikesVideoById,
  getProcessingVideo,
  getVideoRecommendationsForVideo,
  getVideos,
  toggleVideoDisLike,
  toggleVideoLike,
  updateVideo,
  uploadVideo,
} from "@/actions/video";
import { Prisma } from "@prisma/client";

type VideoWithUser = Prisma.VideoGetPayload<{
  include: {
    user: {
      select: {
        name: true;
        image: true;
      };
    };
  };
}>;
interface VideoLikeDislike {
  id: number;
  videoId: string;
  userId: number;
}

interface VideoUploadState {
  videoFile: File | null;
  videoUrl: string | null;
  thumbnailFile: File | null;
  thumbnailUrl: string | null;
  videoTitle: string | null;
  processingLoading: boolean;
  videoDataLoading: boolean;
  uploadStatus: string | null;
  setVideoFile: (file: File | null) => void;
  setThumbnailFile: (file: File | null) => void;
  clearVideo: () => void;
  clearVideos: () => void;
  clearThumbnail: () => void;
  upload: (formData: FormData) => Promise<void>;
  getProcessingVideoDetails: () => Promise<void>;
  resetVideoProcessing: () => void;
  setVideoTitle: (title: string) => void;
  videos: VideoWithUser[];
  fetchVideos: (page: number, limit: number) => Promise<void>;
  totalItems: number | null;
  totalPages: number | null;
  currentPage: number;
  getVideoLikesAndDisLikes: (videoId: string) => Promise<void>;
  videoLikes: VideoLikeDislike[];
  videoDisLikes: VideoLikeDislike[];
  videoLikeDislikesLoading: boolean;
  toggleLike: (videoId: string, userId: number) => Promise<void>;
  toggleDisLike: (videoId: string, userId: number) => Promise<void>;
  videoRecommendations: VideoWithUser[];
  videoRecommendationsLoading: boolean;
  fetchVideoRecommendations: (videoId: string) => Promise<void>;
  deleteVideo: (videoId: string) => Promise<void>;
  updateVideoLoading: boolean;
  updateVideo: (videoId: string, formData: FormData) => Promise<void>;
}

export const useVideoUploadStore = create<VideoUploadState>((set, get) => ({
  totalItems: null,
  totalPages: null,
  currentPage: 0,
  updateVideoLoading: false,
  videoFile: null,
  videoUrl: null,
  videoTitle: null,
  thumbnailFile: null,
  thumbnailUrl: null,
  processingLoading: false,
  videoDataLoading: false,
  uploadStatus: null,
  videoLikeDislikesLoading: false,
  videoRecommendationsLoading: false,
  videoRecommendations: [],
  videos: [],
  videoLikes: [],
  videoDisLikes: [],
  fetchVideos: async (page, limit) => {
    set({ videoDataLoading: true });
    const res = await getVideos(page, limit);
    if (res.success && res.videos) {
      set((prev) => ({
        totalItems: res.totalItems,
        totalPages: res.totalPages,
        currentPage: res.currentPage,
        videos: page === 1 ? res.videos : [...prev.videos, ...res.videos],
      }));
    }
    set({ videoDataLoading: false });
  },
  setVideoFile: (file) => {
    const { videoUrl } = get();
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    set({
      videoFile: file,
      videoUrl: file ? URL.createObjectURL(file) : null,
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

  clearVideo: () => {
    const { videoUrl } = get();
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl);
    }
    set({ videoFile: null, videoUrl: null, uploadStatus: null });
  },

  clearThumbnail: () => {
    const { thumbnailUrl } = get();
    if (thumbnailUrl) {
      URL.revokeObjectURL(thumbnailUrl);
    }
    set({ thumbnailFile: null, thumbnailUrl: null });
  },

  upload: async (formData: FormData) => {
    const { videoFile } = get();
    if (!videoFile) {
      set({ uploadStatus: "No video file selected" });
      return;
    }

    set({ processingLoading: true, uploadStatus: null });

    try {
      const response = await uploadVideo(formData);
      set({
        processingLoading: false,
        videoFile: null,
        videoUrl: null,
        thumbnailFile: null,
        thumbnailUrl: null,
        videoTitle: null,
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
  getProcessingVideoDetails: async () => {
    const videoRes = await getProcessingVideo();
    set({
      videoDataLoading: false,
    });
    if (videoRes.video) {
      set({
        thumbnailUrl: videoRes.video.thumbnail,
        videoTitle: videoRes.video.title,
        processingLoading: videoRes.video.isUploading,
      });
    }
  },
  resetVideoProcessing: () => {
    set({
      processingLoading: false,
      videoFile: null,
      videoUrl: null,
      thumbnailFile: null,
      thumbnailUrl: null,
      videoTitle: null,
    });
  },
  setVideoTitle: (title) => {
    set({ videoTitle: title });
  },
  getVideoLikesAndDisLikes: async (videoId) => {
    set({ videoLikeDislikesLoading: true });
    const res = await getLikesAndDislikesVideoById(videoId);
    if (res.success) {
      set({ videoLikes: res.data?.likes, videoDisLikes: res.data?.disLikes });
    }
    set({ videoLikeDislikesLoading: false });
  },
  toggleLike: async (videoId, userId) => {
    const { videoLikes, videoDisLikes } = get();

    const isLiked = videoLikes.some(
      (like) => like.userId === userId && like.videoId === videoId
    );
    const isDisLiked = videoDisLikes.some(
      (dis) => dis.userId === userId && dis.videoId === videoId
    );

    if (isLiked) {
      set({
        videoLikes: videoLikes.filter(
          (like) => !(like.userId === userId && like.videoId === videoId)
        ),
      });
    } else {
      if (isDisLiked) {
        set({
          videoDisLikes: videoDisLikes.filter(
            (dis) => !(dis.userId === userId && dis.videoId === videoId)
          ),
        });
      }
      set({ videoLikes: [...videoLikes, { id: Date.now(), videoId, userId }] });
    }

    const res = await toggleVideoLike(videoId);

    if (!res.success) {
      await get().getVideoLikesAndDisLikes(videoId);
    }
  },

  toggleDisLike: async (videoId, userId) => {
    const { videoLikes, videoDisLikes } = get();

    const isDisLiked = videoDisLikes.some(
      (dis) => dis.userId === userId && dis.videoId === videoId
    );
    const isLiked = videoLikes.some(
      (like) => like.userId === userId && like.videoId === videoId
    );

    if (isDisLiked) {
      set({
        videoDisLikes: videoDisLikes.filter(
          (dis) => !(dis.userId === userId && dis.videoId === videoId)
        ),
      });
    } else {
      if (isLiked) {
        set({
          videoLikes: videoLikes.filter(
            (like) => !(like.userId === userId && like.videoId === videoId)
          ),
        });
      }
      set({
        videoDisLikes: [...videoDisLikes, { id: Date.now(), videoId, userId }],
      });
    }

    const res = await toggleVideoDisLike(videoId);

    if (!res.success) {
      await get().getVideoLikesAndDisLikes(videoId);
    }
  },
  fetchVideoRecommendations: async (videoId) => {
    set({ videoRecommendationsLoading: true });
    const res = await getVideoRecommendationsForVideo(videoId);
    if (res.success) {
      set({ videoRecommendations: res.recommendedVideos });
    }
    set({ videoRecommendationsLoading: false });
  },
  clearVideos: () => {
    set({ videos: [] });
  },
  deleteVideo: async (videoId: string) => {
    const { videos } = get();
    const updatedVideos = videos.filter((video) => video.videoId !== videoId);
    set({ videos: updatedVideos });

    try {
      const res = await deleteVideo(videoId);
      if (!res.success) {
        set({ videos });
      }
    } catch (error) {
      set({ videos });
    }
  },
  updateVideo: async (videoId: string, formData: FormData) => {
    set({ updateVideoLoading: true });

    const { videos } = get();

    try {
      const res = await updateVideo(videoId, formData);

      if (res.success) {
        const updatedVideos = videos.map((video) =>
          video.videoId === videoId
            ? {
                ...video,
                title: res.updatedVideo!.title,
                thumbnail: res.updatedVideo!.thumbnail,
                description: res.updatedVideo!.description,
              }
            : video
        );
        set({ videos: updatedVideos });
      }
    } catch (error) {
      console.error("Update video failed:", error);
    } finally {
      set({ updateVideoLoading: false });
    }
  },
}));
