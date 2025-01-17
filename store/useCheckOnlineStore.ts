import { create } from "zustand";

interface CheckOnlineStore {
  userIds: { id: string; online: boolean }[];
  addUserId: (id: string, online: boolean) => void;
  updateUserStatus: (id: string, online: boolean) => void;
}

export const useCheckOnlineStore = create<CheckOnlineStore>((set) => ({
  userIds: [],
  addUserId: (id, online) => {
    set((state) => {
      const userExists = state.userIds.some((user) => user.id === id);
      if (!userExists) {
        return {
          userIds: [...state.userIds, { id, online }],
        };
      }
      return state;
    });
  },
  updateUserStatus: (id, online) => {
    set((state) => {
      const existingUser = state.userIds.find((user) => user.id === id);
      if (existingUser) {
        return {
          userIds: state.userIds.map((user) =>
            user.id === id ? { ...user, online } : user
          ),
        };
      }
      return state
    });
  },
}));
