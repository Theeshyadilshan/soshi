import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface KeysState {
  privateKey: string | null;
  publicKey: string | null;
  setKeys: (privateKey: string, publicKey: string) => void;
  clearKeys: () => void;
}

export const useKeysStore = create<KeysState>()(
  persist(
    (set) => ({
      privateKey: null,
      publicKey: null,
      setKeys: (privateKey, publicKey) => set({ privateKey, publicKey }),
      clearKeys: () => set({ privateKey: null, publicKey: null }),
    }),
    {
      name: "keys-storage", 
      storage: createJSONStorage(() => localStorage), 
    }
  )
);
