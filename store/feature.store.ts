import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type FeatureStorePropType = {
  itemDiscount: boolean;
  setItemDiscount: (value: boolean) => void;
};

//! ALL TRUE WHEN UAT or STG version
const DEFAULT_STATE = {
  itemDiscount: false,
};

export const useFeatureStore = create<FeatureStorePropType>()(
  persist(
    set => ({
      ...DEFAULT_STATE,
      setItemDiscount: value => set({ itemDiscount: value }),
    }),
    {
      name: "feature-store",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
