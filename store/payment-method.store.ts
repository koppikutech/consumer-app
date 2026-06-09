import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type PaymentOptions = "cash" | "touchngo" | "grabpay" | "boost";

export type PaymentMethodStore = {
  paymentMethod: PaymentOptions;
  setPaymentMethod: (method: PaymentOptions) => void;
};

export const usePaymentMethod = create<PaymentMethodStore>()(
  persist(
    set => ({
      paymentMethod: "cash",
      setPaymentMethod: (method: PaymentOptions) =>
        set({ paymentMethod: method }),
    }),
    {
      name: "payment-method-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
