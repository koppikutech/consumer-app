import { NearLocationResponseType } from "@/types/Response/NearestLocationResponseType";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type NearestLocationStore = {
  nearestLocation: NearLocationResponseType | null;
  setNearestLocation: (location: NearLocationResponseType | null) => void;
};

export const useNearestLocationStore = create<NearestLocationStore>()(
  persist(
    set => ({
      nearestLocation: {} as NearLocationResponseType,
      setNearestLocation: (location: NearLocationResponseType | null) =>
        set({ nearestLocation: location }),
    }),
    {
      name: "nearest-location-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
