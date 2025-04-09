import { create } from "zustand";
import { getProcessingVideo, uploadVideo } from "@/actions/video";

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
  clearThumbnail: () => void;
  upload: (formData: FormData) => Promise<void>;
  getProcessingVideoDetails: () => Promise<void>;
  resetVideoProcessing: () => void;
  setVideoTitle:(title:string)=>void;
}

export const useVideoUploadStore = create<VideoUploadState>((set, get) => ({
  videoFile: null,
  videoUrl: null,
  videoTitle: null,
  thumbnailFile: null,
  thumbnailUrl: null,
  processingLoading: false,
  videoDataLoading: false,
  uploadStatus: null,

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
  setVideoTitle:(title)=>{
    set({videoTitle:title})
  }
}));
