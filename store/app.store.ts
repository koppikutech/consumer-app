// store/app.store.ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type AppState = {
  lastUsed: Date | null;
  setLastUsed: (time: Date) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    set => ({
      lastUsed: null,
      setLastUsed: time => set({ lastUsed: time }),
    }),
    {
      name: "app-store",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
