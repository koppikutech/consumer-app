import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist, StateStorage } from "zustand/middleware";
import * as SecureStore from "expo-secure-store";

const SecureStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    return (await SecureStore.getItemAsync(name)) || null;
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await SecureStore.setItemAsync(name, value);
  },
  removeItem: async (name: string): Promise<void> => {
    await SecureStore.deleteItemAsync(name);
  },
};

export type TokenStore = {
  token: string | null;
  setToken: (token: string) => void;
  removeToken: () => void;
};

export const useTokenStore = create<TokenStore>()(
  persist(
    set => ({
      token: null,
      setToken: token => set({ token }),
      removeToken: () => set({ token: null }),
    }),
    {
      name: "token-storage",
      storage: createJSONStorage(() => SecureStorage),
    }
  )
);
