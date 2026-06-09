import { useTokenStore } from "@/store/token.store";
import { router, useSegments } from "expo-router";
import { jwtDecode } from "jwt-decode";
import { createContext, useContext, useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import * as Location from "expo-location";
import ENDPOINTS, { CUSTOMER } from "@/lib/endpoints";
import useRequest from "@/hooks/useRequest";
import { useOutletStore } from "@/store/outlet.store";
import { useNearestLocationStore } from "@/store/nearest-location.store";
import useCartStore from "@/store/cart.store";
import useRecievingMethod from "./RecievingMethodContext";
import analytics from "@/services/firebase-analytics";
import updateCustomerLocationService from "@/utils/locationUpdater";

type AuthContextType = {
  isAuthenticated: () => Promise<void>;
  getCustomerLocation: () => Promise<Location.LocationObject | void>;
  updateCustomerLocation: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const segments: string[] = useSegments();
  const { token, removeToken, setToken } = useTokenStore();
  const {
    setLocation,
    location,
    customerId,
    setIsAuthenticated,
    isAuthenticated: isAuthenticatedStore,
    resetAuth,
    customerInfo,
  } = useAuthStore();
  const request = useRequest();
  const { setOutlet } = useOutletStore();
  const { setNearestLocation } = useNearestLocationStore();
  const { resetCart } = useCartStore();
  const { setRecievingMethod } = useRecievingMethod();

  const isAuthenticated = async () => {
    // if (!Boolean(customerId)) return router.replace("/login");

    if (token && isAuthenticatedStore) {
      if (new Date((jwtDecode(token).exp as number) * 1000) < new Date()) {
        const refreshTokenResponse = await refreshToken(token);

        if (!refreshTokenResponse) {
          setIsAuthenticated(false);
          removeToken();
          setNearestLocation(null);
          setOutlet(null);
          resetCart();
          setRecievingMethod(null);
          setIsAuthenticated(false);
          resetAuth();
          return router.replace({
            pathname: "/login",
          });
        }
      }

      setIsAuthenticated(true);

      //log to firebase
      await analytics().setUserId(customerInfo?.id?.toString() ?? null);
      await analytics().setUserProperties({
        ...customerInfo,
        id: customerInfo?.id?.toString() ?? null,
      });

      return router.replace({
        pathname: "/home",
      });
    }

    setIsAuthenticated(false);

    if (segments.includes("home") && !isAuthenticatedStore) {
      return;
    }
    return router.replace({
      pathname: "/login",
    });
  };

  const getCustomerLocation = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      // router.replace({
      //   pathname: "/location-permission-denied",
      // });
      return;
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Highest,
    });

    if (
      !Boolean(location.coords.longitude) ||
      !Boolean(location.coords.latitude)
    )
      return;

    setLocation({
      longitude: location.coords.longitude,
      latitude: location.coords.latitude,
    });

    return location;
  };

  const updateCustomerLocation = async () => {
    if (!Boolean(location) || !Boolean(customerId) || !isAuthenticatedStore)
      return;

    await updateCustomerLocationService({
      customerId: customerId!,
      customerInfo: customerInfo!,
      request,
      setLocation,
    });
  };

  const refreshToken = async (token: string) => {
    const response = await request.post<{ data: { token: string } }>(
      ENDPOINTS.refreshToken,
      {
        token,
      }
    );

    if (!response.success) {
      setIsAuthenticated(false);
      alert(response.errorMessage);
      return false;
    }

    setIsAuthenticated(true);
    setToken(response?.data?.data?.token);

    return true;
  };

  useEffect(() => {
    const initializeAuth = async () => {
      await isAuthenticated();
      await getCustomerLocation();
      await updateCustomerLocation();
    };

    initializeAuth();
  }, [customerId]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        updateCustomerLocation,
        getCustomerLocation,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default useAuth;
