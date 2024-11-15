import { createPostAction, getPostsAction } from "@/actions/posts";
import { CreatePostFormData } from "@/schema/createPostSchema";
import { Prisma } from "@prisma/client";
import { error } from "console";
import { create } from "zustand";

type Post = Prisma.PostGetPayload<{
  include: { user: true; likes: true; disLikes: true };
}>;

type PostStore = {
  posts: Post[];
  loading: boolean;
  error: string | null;
  createError: string | null;
  fetchPosts: () => Promise<void>;
  createPost: (data: CreatePostFormData) => Promise<boolean>;
};

export const usePostStore = create<PostStore>((set) => ({
  posts: [],
  loading: false,
  error: null,
  createError:null,

  fetchPosts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getPostsAction();
      if (response.success) {
        set({ posts: response.posts || [], loading: false });
      } else {
        set({
          error: response.error || "Failed to fetch posts",
          loading: false,
        });
      }
    } catch (error) {
      set({ error: "An unexpected error occurred", loading: false });
    }
  },

  createPost: async (data: CreatePostFormData): Promise<boolean> => {
    set({ loading: true, error: null });
    try {
      const response = await createPostAction(data);

      if (response.success && response.post) {
        set((state) => ({
          posts: [response.post, ...state.posts],
          loading: false,
        }));
        return true;
      } else {
        const errorMessage = response.error || "Failed to create post";
        set({ createError: errorMessage, loading: false });
        return false;
      }
    } catch (error) {
      const unexpectedError =
        "An unexpected error occurred while creating the post";
      set({ createError: unexpectedError, loading: false });
      return false; 
    }
  },
}));
