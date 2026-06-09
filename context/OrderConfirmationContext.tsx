import CustomButton from "@/components/CustomButton";
import Icon from "@/components/Icon";
import useColorPalette from "@/hooks/useColorPalette";
import { useFeatureStore } from "@/store/feature.store";
import { useNearestLocationStore } from "@/store/nearest-location.store";
import { useOrderStore } from "@/store/order.store";
import { useOutletStore } from "@/store/outlet.store";
import { useTabsUIStore } from "@/store/tabui.store";
import { FontAwesome6 } from "@expo/vector-icons";
import { router } from "expo-router";
import { createContext, useContext, useEffect } from "react";
import { Image, Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

type OrderConfirmationContextType = {};

const OrderConfirmationContext =
  createContext<OrderConfirmationContextType | null>(null);

export const OrderConfirmationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { bottom } = useSafeAreaInsets();
  const color = useColorPalette();
  const { itemDiscount } = useFeatureStore();
  const { setActiveTabUI } = useTabsUIStore();
  const {
    isOrderConfirmationModalShow,
    setIsOrderConfirmationModalShow,
    recievingMethod,
  } = useOrderStore();
  const { outlet } = useOutletStore();
  const { nearestLocation } = useNearestLocationStore();

  const modalPosition = useSharedValue(1000);
  const backdropOpacity = useSharedValue(0);

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: modalPosition.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  useEffect(() => {
    if (isOrderConfirmationModalShow) {
      modalPosition.value = withTiming(0, { duration: 200 }); // Slide up
      backdropOpacity.value = withTiming(1, { duration: 200 }); // Fade in
    } else {
      modalPosition.value = withTiming(1000, { duration: 200 }); // Slide down
      backdropOpacity.value = withTiming(0, { duration: 200 }); // Fade out
    }
  }, [isOrderConfirmationModalShow]);

  return (
    <OrderConfirmationContext.Provider value={{}}>
      {children}

      {isOrderConfirmationModalShow && (
        <SafeAreaView className="flex-1 absolute top-0 left-0 right-0 bottom-0 z-10">
          <Animated.View
            style={[
              backdropStyle,
              {
                backgroundColor: "rgba(0,0,0,0.75)",
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                right: 0,
              },
            ]}>
            <Pressable
              className="flex-1"
              onPress={() => setIsOrderConfirmationModalShow(false)}
            />
          </Animated.View>
          <Animated.View
            style={modalStyle}
            className="flex-1 absolute bottom-0 left-0 right-0 p-container rounded-t-3xl">
            <View
              className="border border-gray bg-white absolute left-0 right-0 p-container rounded-t-3xl"
              style={{
                bottom,
                marginBottom: -bottom,
                paddingBottom: bottom + 16,
              }}>
              <Text className="text-xl text-center text-primary font-jostMedium mb-8">
                Order Confirmation
              </Text>
              <View className="flex flex-row items-start justify-center mb-6">
                <Image
                  source={
                    recievingMethod === "Delivery"
                      ? require("@/assets/images/icons/delivery.png")
                      : require("@/assets/images/icons/pickup.png")
                  }
                  className="w-32 h-32"
                  resizeMode="contain"
                />
                <View className="flex flex-col items-start flex-1">
                  <View className="px-6 py-1 bg-primary-200 rounded-full self-start">
                    <Text className="text-base text-primary font-alfredinoSemirounded uppercase">
                      {recievingMethod}
                    </Text>
                  </View>
                  <View className="flex flex-row items-start mt-4">
                    <Icon
                      name="MapPin"
                      size={24}
                      color={color.primary.DEFAULT}
                    />
                    <Text className="text-sm text-primary font-jostMedium ml-1">
                      {outlet?.name ||
                        nearestLocation?.location?.name ||
                        "Location Name"}
                    </Text>
                  </View>
                  <Text className="text-sm text-primary font-jostRegular mt-2 ml-1">
                    {outlet?.address ||
                      nearestLocation?.location?.address ||
                      "Location Address"}
                  </Text>

                  <Pressable
                    className="flex flex-row items-center justify-center mt-2"
                    onPress={() => {
                      router.navigate("/(outlet)/state");
                      setIsOrderConfirmationModalShow(false);
                    }}>
                    <Text className="text-base text-primary font-alfredinoSemirounded uppercase mr-1">
                      Change Outlet
                    </Text>
                    <FontAwesome6
                      name="chevron-right"
                      color={color.primary.DEFAULT}
                      size={16}
                    />
                  </Pressable>
                </View>
              </View>

              <CustomButton
                title="CONFIRM ORDER"
                handlePress={() => {
                  setActiveTabUI("checkout");
                  setIsOrderConfirmationModalShow(false);

                  if (itemDiscount) router.replace("/(checkout-new)");
                  else router.replace("/(checkout)");
                }}
                containerStyles="mt-2 py-4 rounded-full"
                textStyles="text-white font-alfredinoSemirounded text-base"
              />
            </View>
          </Animated.View>
        </SafeAreaView>
      )}
    </OrderConfirmationContext.Provider>
  );
};

const useOrderConfirmation = () => {
  const context = useContext(OrderConfirmationContext);
  if (!context) {
    throw new Error(
      "useOrderConfirmation must be used within a OrderConfirmationProvider"
    );
  }
  return context;
};

export default useOrderConfirmation;
