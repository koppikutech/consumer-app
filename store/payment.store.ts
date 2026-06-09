import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type PaymentStore = {
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
  orderId: string | null;
  setOrderId: (orderId: string | null) => void;
  reset: () => void;
};

export const usePaymentStore = create<PaymentStore>()(
  persist(
    set => ({
      isLoading: false,
      setLoading: isLoading => set({ isLoading }),
      orderId: null,
      setOrderId: orderId => set({ orderId }),
      reset: () => set({ isLoading: false, orderId: null }),
    }),
    {
      name: "payment-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
