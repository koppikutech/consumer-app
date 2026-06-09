import { Outlet } from "@/types/Model/OutletType";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type OutletStore = {
  outlet: Outlet | null;
  setOutlet: (outlet: Outlet | null) => void;
  isClosed: boolean | null;
  setIsClosed: (outlet: boolean | null) => void;
};

export const useOutletStore = create<OutletStore>()(
  persist(
    set => ({
      outlet: null,
      setOutlet: outlet => set({ outlet }),
      isClosed: null,
      setIsClosed: isClosed => set({ isClosed }),
    }),
    {
      name: "outlet-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
