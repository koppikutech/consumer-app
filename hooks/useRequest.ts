import Request from "@/services/Request";
import { useTokenStore } from "@/store/token.store";
import { AxiosRequestConfig } from "axios";
import Constants from "expo-constants";
import { router } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import { useOutletStore } from "@/store/outlet.store";
import { useNearestLocationStore } from "@/store/nearest-location.store";
import useCartStore from "@/store/cart.store";

const useRequest = (
  onLoading?: () => void,
  offLoading?: () => void,
  config?: AxiosRequestConfig,
) => {
  const { extra } = Constants.expoConfig;
  const BASE_URL = extra.base_url || "https://appadmin.koppiku.com";

  const { token, removeToken } = useTokenStore();
  const { resetAuth, setIsAuthenticated } = useAuthStore();
  const { setOutlet } = useOutletStore();
  const { setNearestLocation } = useNearestLocationStore();
  const { resetCart } = useCartStore();
  const CONFIG = {
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    ...config,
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

  const request = new Request(
    BASE_URL,
    CONFIG,
    {
      show: () => {
        onLoading && onLoading();
      },
      hide: () => {
        offLoading && offLoading();
      },
    },
    handleLogout,
  );

  return request;
};

export default useRequest;
