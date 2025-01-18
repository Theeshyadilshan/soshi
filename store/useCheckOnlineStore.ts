import { create } from "zustand";

interface CheckOnlineStore {
  userIds: { id: string; online: boolean }[];
  updateUserStatus: (id: string, online: boolean) => void;
}

export const useCheckOnlineStore = create<CheckOnlineStore>((set) => ({
  userIds: [],
  updateUserStatus: (id, online) => {
    set((state) => {
      const existingUser = state.userIds.find((user) => user.id === id);
      if (existingUser) {
        return {
          userIds: state.userIds.map((user) =>
            user.id === id ? { ...user, online } : user
          ),
        };
      } else {
        return {
          userIds: [...state.userIds, { id, online }],
        };
      }
    });
  },
  
}));
