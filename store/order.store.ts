import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type OrderStore = {
  recievingMethod: "Delivery" | "Pickup" | null;
  setRecievingMethod: (method: "Delivery" | "Pickup" | null) => void;
  isRecievingMethodModalShow: boolean;
  setIsRecievingMethodModalShow: (show: boolean) => void;
  isOrderConfirmationModalShow: boolean;
  setIsOrderConfirmationModalShow: (show: boolean) => void;
};

export const useOrderStore = create<OrderStore>()(
  persist(
    set => ({
      recievingMethod: null,
      setRecievingMethod: method => set({ recievingMethod: method }),
      isRecievingMethodModalShow: false,
      setIsRecievingMethodModalShow(show) {
        set({ isRecievingMethodModalShow: show });
      },
      isOrderConfirmationModalShow: false,
      setIsOrderConfirmationModalShow(show) {
        set({ isOrderConfirmationModalShow: show });
      },
    }),
    {
      name: "order-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
