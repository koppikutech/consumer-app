import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type OrderStore = {
  recievingMethod: "Delivery" | "Pickup" | "RoomService" | null;
  setRecievingMethod: (method: "Delivery" | "Pickup" | "RoomService" | null) => void;
  isRecievingMethodModalShow: boolean;
  setIsRecievingMethodModalShow: (show: boolean) => void;
  isOrderConfirmationModalShow: boolean;
  setIsOrderConfirmationModalShow: (show: boolean) => void;
  roomServiceSpotId: number | null;
  setRoomServiceSpotId: (id: number | null) => void;
  roomServiceTime: string | null;
  setRoomServiceTime: (time: string | null) => void;
};

export const useOrderStore = create<OrderStore>()(
  persist(
    set => ({
      recievingMethod: null,
      setRecievingMethod: (method) => set({
        recievingMethod: method,
        ...(method !== 'RoomService' && { roomServiceSpotId: null, roomServiceTime: null }),
      }),
      isRecievingMethodModalShow: false,
      setIsRecievingMethodModalShow(show) {
        set({ isRecievingMethodModalShow: show });
      },
      isOrderConfirmationModalShow: false,
      setIsOrderConfirmationModalShow(show) {
        set({ isOrderConfirmationModalShow: show });
      },
      roomServiceSpotId: null,
      setRoomServiceSpotId: (id) => set({ roomServiceSpotId: id }),
      roomServiceTime: null,
      setRoomServiceTime: (time) => set({ roomServiceTime: time }),
    }),
    {
      name: "order-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
