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

export type Location = {
  longitude: number;
  latitude: number;
};

export type CustomerInfo = {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
};

export type AuthStore = {
  isAuthenticated: boolean;
  setIsAuthenticated: (isAuthenticated: boolean) => void;
  customerId: number | null;
  setCustomerId: (customerId: number) => void;
  phoneNumber: string | null;
  setPhoneNumber: (phoneNumber: string) => void;
  location: Location | null;
  setLocation: (location: Location) => void;
  countryCode: string | null;
  setCountryCode: (countryCode: string) => void;
  customerInfo: CustomerInfo | null;
  setCustomerInfo: (customerInfo: CustomerInfo | null) => void;
  resetAuth: () => void;
};

export const useAuthStore = create<AuthStore>()(
  persist(
    set => ({
      isAuthenticated: false,
      setIsAuthenticated: isAuthenticated => set({ isAuthenticated }),
      customerId: null,
      setCustomerId: customerId => set({ customerId }),
      phoneNumber: null,
      setPhoneNumber: phoneNumber => set({ phoneNumber }),
      location: null,
      setLocation: location => set({ location }),
      countryCode: null,
      setCountryCode: countryCode => set({ countryCode }),
      customerInfo: null,
      setCustomerInfo: customerInfo => set({ customerInfo }),
      resetAuth: () =>
        set({
          customerId: null,
          phoneNumber: null,
          location: null,
          countryCode: null,
          customerInfo: null,
        }),
    }),
    {
      name: "auth",
      storage: createJSONStorage(() => SecureStorage),
    }
  )
);
