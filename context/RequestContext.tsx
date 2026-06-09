import { createContext, useContext } from "react";
import useLoading from "@/context/LoadingContext";
import Request from "@/services/Request";
import { useTokenStore } from "@/store/token.store";
import Constants from "expo-constants";
import { router } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import { useOutletStore } from "@/store/outlet.store";
import { useNearestLocationStore } from "@/store/nearest-location.store";
import useCartStore from "@/store/cart.store";

type RequestContextType = {
  request: Request;
};

const RequestContext = createContext<RequestContextType | null>(null);

export const RequestProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { loadingOn, loadingOff } = useLoading();
  const { token, removeToken } = useTokenStore();
  const { resetAuth, setIsAuthenticated, isAuthenticated } = useAuthStore();
  const { setOutlet } = useOutletStore();
  const { setNearestLocation } = useNearestLocationStore();
  const { resetCart } = useCartStore();

  const { extra } = Constants.expoConfig;
  const BASE_URL = extra.base_url || "https://appadmin.koppiku.com";
  const CONFIG = {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  };

  const LOADING = {
    show: () => {
      loadingOn();
    },
    hide: () => {
      loadingOff();
    },
  };

  const handleLogout = () => {
    // router.replace("/login");
    removeToken();
    setNearestLocation(null);
    setOutlet(null);
    resetCart();
    // setRecievingMethod(null);
    setIsAuthenticated(false);
    resetAuth();
    return;
  };

  const request = new Request(BASE_URL, CONFIG, LOADING, handleLogout);

  return (
    <RequestContext.Provider value={{ request }}>
      {children}
    </RequestContext.Provider>
  );
};

/**
 * Custom hook to use the request instance
 * @param customRequest Custom request instance
 * @returns Request instance
 * @throws Error if used outside of RequestProvider
 */
const useGlobalRequest = (customRequest?: Request) => {
  const context = useContext(RequestContext);
  if (!context) {
    throw new Error("useGlobalRequest must be used within a RequestProvider");
  }

  return customRequest ?? context.request;
};

export default useGlobalRequest;
