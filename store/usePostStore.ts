import { getPosts } from "@/actions/posts";
import { Prisma } from "@prisma/client";
import { create } from "zustand";

type PostWithUser = Prisma.PostGetPayload<{ include: { user: true } }>;

type PostStore = {
  posts: PostWithUser[];
  loading: boolean;
  error: string | null;
  fetchPosts: () => Promise<void>;
};

export const usePostStore = create<PostStore>((set) => ({
  posts: [],
  loading: false,
  error: null,

  fetchPosts: async () => {
    set({ loading: true, error: null });
    try {
      const response = await getPosts();
      if (response.success) {
        set({ posts: response.posts || [], loading: false });
      } else {
        set({ error: response.error || "Failed to fetch posts", loading: false });
      }
    } catch (error) {
      set({ error: "An unexpected error occurred", loading: false });
    }
  },
}));

