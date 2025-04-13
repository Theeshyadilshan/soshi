import { getFollowingsAction } from "@/actions/user";
import { create } from "zustand";

interface Followings {
  id: number;
  name: string;
  username: string;
  email: string;
  image: string | null;
}

type SidebarState = {
  isOpen: boolean;
  toggleSidebar: () => void;
  followings: Followings[];
  loading: boolean; 
  getFollowings: () => Promise<void>;
};

export const useSidebarStore = create<SidebarState>((set) => ({
  isOpen: true,
  toggleSidebar: () => set((state) => ({ isOpen: !state.isOpen })),
  followings: [],
  loading: false, 
  getFollowings: async () => {
    set({ loading: true }); 
    const res = await getFollowingsAction();
    if (res.success) {
      set({ followings: res.followings });
    }
    set({ loading: false }); 
  },
}));

