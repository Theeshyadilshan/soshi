import {
  createPostAction,
  deletePostAction,
  getPostsAction,
  toggleBlockPostAction,
  toggleDisLike,
  toggleLike,
  updatePostDescriptionAction,
} from "@/actions/posts";
import { CreatePostFormData } from "@/schema/createPostSchema";
import { Post } from "@/types/postTypes";
import { create } from "zustand";

type PostStore = {
  posts: Post[];
  loading: boolean;
  error: string | null;
  createError: string | null;
  fetchPosts: () => Promise<void>;
  createPost: (data: CreatePostFormData) => Promise<boolean>;
  toggleLike: (postId: number, userId: number) => Promise<void>;
  toggleDisLike: (postId: number, userId: number) => Promise<void>;
  updatePostDescription: (
    postId: number,
    newDescription: string
  ) => Promise<void>;
  toggleBlockPost: (postId: number) => Promise<void>;
  deletePost: (postId: number) => Promise<void>;
};

export const usePostStore = create<PostStore>((set, get) => ({
  posts: [],
  loading: false,
  error: null,
  createError: null,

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
        "An unexpected error occurred while creating the post" + error;
      set({ createError: unexpectedError, loading: false });
      return false;
    }
  },
  toggleLike: async (postId: number, userId: number) => {
    userId = Number(userId);
    const posts = get().posts;
    const postIndex = posts.findIndex((post) => post.id === postId);

    if (postIndex === -1) return;

    const post = posts[postIndex];
    const liked = post.likes.some((like) => like.userId === userId);
    const disliked = post.disLikes.some((dislike) => dislike.userId === userId);

    const previousState = [...posts];

    const updatedDisLikes = disliked
      ? post.disLikes.filter((dislike) => dislike.userId !== userId)
      : post.disLikes;

    const updatedLikes = liked
      ? post.likes.filter((like) => like.userId !== userId)
      : [...post.likes, { id: Math.random(), userId, postId }];

    const updatedPost = {
      ...post,
      likes: updatedLikes,
      disLikes: updatedDisLikes,
    };
    const updatedPosts = [...posts];
    updatedPosts[postIndex] = updatedPost;
    set({ posts: updatedPosts });

    try {
      const response = await toggleLike(postId);
      if (!response.success) {
        set({ posts: previousState });
      }
    } catch (error) {
      set({ posts: previousState });
    }
  },

  toggleDisLike: async (postId: number, userId: number) => {
    userId = Number(userId);

    const posts = get().posts;
    const postIndex = posts.findIndex((post) => post.id === postId);

    if (postIndex === -1) return;

    const post = posts[postIndex];
    const disliked = post.disLikes.some((dislike) => dislike.userId === userId);
    const liked = post.likes.some((like) => like.userId === userId);

    const previousState = [...posts];

    const updatedLikes = liked
      ? post.likes.filter((like) => like.userId !== userId)
      : post.likes;
    const updatedDisLikes = disliked
      ? post.disLikes.filter((dislike) => dislike.userId !== userId)
      : [...post.disLikes, { id: -1, userId, postId }];

    const updatedPost = {
      ...post,
      likes: updatedLikes,
      disLikes: updatedDisLikes,
    };
    const updatedPosts = [...posts];
    updatedPosts[postIndex] = updatedPost;
    set({ posts: updatedPosts });

    try {
      const response = await toggleDisLike(postId);
      if (!response.success) {
        set({ posts: previousState });
      }
    } catch (error) {
      set({ posts: previousState });
    }
  },
  updatePostDescription: async (postId, newDescription) => {
    const posts = get().posts;
    const postIndex = posts.findIndex((post) => post.id === postId);

    if (postIndex === -1) return;

    const post = posts[postIndex];
    const previousState = [...posts];

    const updatedPost = { ...post, description: newDescription };
    const updatedPosts = [...posts];
    updatedPosts[postIndex] = updatedPost;
    set({ posts: updatedPosts });

    try {
      const response = await updatePostDescriptionAction(
        postId,
        newDescription
      );
      if (!response.success) {
        set({ posts: previousState });
      }
    } catch (error) {
      set({ posts: previousState });
    }
  },
  toggleBlockPost: async (postId: number) => {
    const posts = get().posts;
    const postIndex = posts.findIndex((post) => post.id === postId);

    if (postIndex === -1) return;

    const post = posts[postIndex];
    const previousState = [...posts];

    const updatedPost = { ...post, isBlocked: !post.isBlocked };
    const updatedPosts = [...posts];
    updatedPosts[postIndex] = updatedPost;
    set({ posts: updatedPosts });

    try {
      const response = await toggleBlockPostAction(postId);
      if (!response.success) {
        set({ posts: previousState });
      }
    } catch (error) {
      set({ posts: previousState });
    }
  },
  deletePost: async (postId: number) => {
    try {
      const response = await deletePostAction(postId);

      if (response.success) {
        set((state) => ({
          posts: state.posts.filter((post) => post.id !== postId),
        }));
      } else {
        console.error(response.error);
      }
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  },
}));
