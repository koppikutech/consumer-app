import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ActiveTabUI =
  | "tabbar"
  | "cart"
  | "order"
  | "none"
  | "checkout"
  | "edit-product";

type TabsUIStore = {
  activeTabUI: ActiveTabUI;
  setActiveTabUI: (tab: ActiveTabUI) => void;
};

export const useTabsUIStore = create<TabsUIStore>()(
  persist(
    set => ({
      activeTabUI: "tabbar",
      setActiveTabUI: tab => set({ activeTabUI: tab }),
    }),
    {
      name: "tabs-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
