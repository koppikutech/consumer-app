import { AuthProvider } from "@/context/AuthContext";
import { LoadingProvider } from "@/context/LoadingContext";
import { NetInfoProvider } from "@/context/NetInfoContext";
import NewUpdateProvider from "@/context/NewUpdateContext";
import { RecievingMethodProvider } from "@/context/RecievingMethodContext";
import { router, Stack, useSegments } from "expo-router";
import { useEffect, useRef, useState } from "react";
import * as SplashScreen from "expo-splash-screen";
import { AppState, AppStateStatus, Image, LogBox } from "react-native";
import * as Font from "expo-font";
import { TabBarProvider } from "@/context/TabBarContext";
import { OrderConfirmationProvider } from "@/context/OrderConfirmationContext";
import { RequestProvider } from "@/context/RequestContext";
import { ResendOTPProvider } from "@/context/ResendOTPContext";
import * as Notifications from "expo-notifications";
import { NotificationProvider } from "@/context/NotificationContext";
import { RequestReviewProvider } from "@/context/RequestReviewContext";
import { registerBackgroundTask } from "@/services/tasks";
import remoteConfig from "@/services/firebase-remote-config";
import { useFeatureStore } from "@/store/feature.store";
import updateCustomerLocationService from "@/utils/locationUpdater";
import { useAuthStore } from "@/store/auth.store";
import useRequest from "@/hooks/useRequest";
import { useTabsStore } from "@/store/tabs.store";
import useCartStore from "@/store/cart.store";

LogBox.ignoreAllLogs();

SplashScreen.preventAutoHideAsync();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldShowAlert: true,
  }),
});

// AppRegistry.registerHeadlessTask(
//   "ReactNativeFirebaseMessagingHeadlessTask",
//   () => async remoteMessage => {
//     console.log("Headless task message:", remoteMessage);
//   }
// );

export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);
  const { setItemDiscount } = useFeatureStore();

  const segments: string[] = useSegments();
  const request = useRequest();
  const { setLocation, customerId, customerInfo } = useAuthStore();
  const { setActiveTab } = useTabsStore();
  const { cart } = useCartStore();

  const segmentsRef = useRef(segments);
  const cartRef = useRef(cart);
  const lastAppState = useRef<AppStateStatus>(AppState.currentState);

  const handleAppStateChange = async (nextAppState: AppStateStatus) => {
    if (lastAppState.current === nextAppState) return;
    const itemCount = cartRef.current.cart.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );
    // console.log(`[AppState] ${lastAppState.current} → ${nextAppState}`);

    // Only respond to background → active
    if (
      lastAppState.current.match(/inactive|background/) &&
      nextAppState === "active"
    ) {
      // const currentSegments = segmentsRef.current;

      // if (currentSegments.includes("order") && itemCount === 0) {
      //   router.replace("/home");
      //   setActiveTab("home");
      // }

      // Update location when app comes to foreground
      if (customerId && customerInfo) {
        await updateCustomerLocationService({
          customerId: customerId,
          customerInfo: customerInfo,
          request,
          setLocation,
        });
      }
    }

    lastAppState.current = nextAppState;
  };

  // Update refs when segments or cart changes
  useEffect(() => {
    segmentsRef.current = segments;
    cartRef.current = cart;
  }, [segments, cart]);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange,
    );
    return () => subscription.remove();
  }, []);

  // Update location every 15 seconds for traveling users
  useEffect(() => {
    const locationInterval = setInterval(async () => {
      if (customerId && customerInfo) {
        await updateCustomerLocationService({
          customerId: customerId,
          customerInfo: customerInfo,
          request,
          setLocation,
        });
      }
    }, 15000); // 15 seconds

    return () => clearInterval(locationInterval);
  }, [customerId, customerInfo]);

  useEffect(() => {
    async function prepare() {
      try {
        // remoteConfig()
        //   .fetchAndActivate()
        //   .then(fetchedRemotely => {
        //     if (fetchedRemotely) {
        //       console.log(
        //         "Configs were retrieved from the backend and activated."
        //       );

        //       const itemDiscountFeature =
        //         remoteConfig().getValue("item_discount");

        //       setItemDiscount(itemDiscountFeature?.asBoolean());
        //     } else {
        //       console.log(
        //         "No configs were fetched from the backend, and the local configs were already activated"
        //       );
        //     }
        //   });

        await Font.loadAsync({
          "Jost-Regular": require("@/assets/fonts/Jost-Regular.ttf"),
          "Jost-Medium": require("@/assets/fonts/Jost-Medium.ttf"),
          "Jost-Bold": require("@/assets/fonts/Jost-Bold.ttf"),
          "Alfredino-Semirounded": require("@/assets/fonts/Alfredino-Semirounded.ttf"),
        });
        await SplashScreen.hideAsync();
        await new Promise(resolve => setTimeout(resolve, 2000));
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
      }
    }

    // registerBackgroundTask();
    prepare();
  }, []);

  useEffect(() => {
    const subscribe = remoteConfig().onConfigUpdated(async snapshot => {
      console.log("New config values fetched:", snapshot?.updatedKeys);
      await remoteConfig().activate();
      // can access the updated values
      const itemDiscountFeature = remoteConfig()
        .getValue("item_discount")
        .asBoolean();

      setItemDiscount(itemDiscountFeature);
      console.log("itemDiscountFeature", itemDiscountFeature);
    });

    return () => {
      subscribe();
    };
  }, []);

  if (!appIsReady) {
    return (
      <Image
        source={require("@/assets/images/splash2.png")}
        style={{
          height: "100%",
          width: "100%",
        }}
      />
    );
  }

  return (
    <NetInfoProvider>
      <LoadingProvider>
        <RequestProvider>
          <NewUpdateProvider>
            <ResendOTPProvider>
              <RecievingMethodProvider>
                <AuthProvider>
                  <TabBarProvider>
                    <OrderConfirmationProvider>
                      <NotificationProvider>
                        <RequestReviewProvider>
                          <Stack
                            screenOptions={{
                              headerShown: false,
                            }}>
                            <Stack.Screen name="login" />
                            <Stack.Screen name="otp" />
                            <Stack.Screen name="home" />
                            <Stack.Screen name="order" />
                            <Stack.Screen name="(outlet)" />
                            <Stack.Screen name="new-update" />
                            <Stack.Screen name="(carousel)" />
                            <Stack.Screen name="(product)" />
                            <Stack.Screen name="(checkout)" />
                            <Stack.Screen name="(checkout-new)" />
                            <Stack.Screen name="(edit-product)" />
                            <Stack.Screen name="(voucher)" />
                            <Stack.Screen name="(rewards)" />
                            <Stack.Screen name="(profile)" />
                            <Stack.Screen name="(order-success)" />
                            <Stack.Screen name="(product-with-rewards)" />
                          </Stack>
                        </RequestReviewProvider>
                      </NotificationProvider>
                    </OrderConfirmationProvider>
                  </TabBarProvider>
                </AuthProvider>
              </RecievingMethodProvider>
            </ResendOTPProvider>
          </NewUpdateProvider>
        </RequestProvider>
      </LoadingProvider>
    </NetInfoProvider>
  );
}
