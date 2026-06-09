import CustomButton from "@/components/CustomButton";
import { OrderStore, useOrderStore } from "@/store/order.store";
import { useTabsStore } from "@/store/tabs.store";
import { router, useSegments } from "expo-router";
import { createContext, ReactNode, useContext, useEffect } from "react";
import { Image, Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const RecievingMethodContext = createContext<OrderStore | null>(null);

export const RecievingMethodProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const {
    recievingMethod,
    setRecievingMethod,
    isRecievingMethodModalShow,
    setIsRecievingMethodModalShow,
    isOrderConfirmationModalShow,
    setIsOrderConfirmationModalShow,
  } = useOrderStore();
  const { setActiveTab } = useTabsStore();
  const segments: string[] = useSegments();

  const modalPosition = useSharedValue(1000);
  const backdropOpacity = useSharedValue(0);

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: modalPosition.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  useEffect(() => {
    if (isRecievingMethodModalShow) {
      modalPosition.value = withTiming(0, { duration: 200 }); // Slide up
      backdropOpacity.value = withTiming(1, { duration: 200 }); // Fade in
    } else {
      modalPosition.value = withTiming(1000, { duration: 200 }); // Slide down
      backdropOpacity.value = withTiming(0, { duration: 200 }); // Fade out
    }
  }, [isRecievingMethodModalShow]);

  return (
    <RecievingMethodContext.Provider
      value={{
        recievingMethod,
        setRecievingMethod,
        isRecievingMethodModalShow,
        setIsRecievingMethodModalShow,
        isOrderConfirmationModalShow,
        setIsOrderConfirmationModalShow,
      }}>
      {children}

      {isRecievingMethodModalShow && (
        <SafeAreaView className="flex-1 absolute top-0 left-0 right-0 bottom-0">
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
              onPress={() => setIsRecievingMethodModalShow(false)}
            />
          </Animated.View>
          <Animated.View
            style={modalStyle}
            className="flex-1 border border-gray bg-white absolute bottom-0 left-0 right-0 p-container rounded-t-3xl">
            <Text className="text-2xl text-center text-primary font-alfredinoSemirounded">
              How do you want your order?
            </Text>
            <View className="flex flex-row">
              <Pressable
                onPress={() => {
                  // setActiveTab("order");
                  // setRecievingMethod("Delivery");
                  // setIsRecievingMethodModalShow(false);
                  // if (!recievingMethod) {
                  //   router.navigate("/order");
                  // }
                  alert("Coming Soon!");
                }}
                className="flex flex-col items-center flex-1 opacity-50">
                <Image
                  source={require("@/assets/images/icons/delivery.png")}
                  className="self-center h-44 w-44"
                  resizeMode="contain"
                />
                <Text className="text-2xl text-primary font-alfredinoSemirounded">
                  Delivery
                </Text>
                <Text className="text-center text-xs text-primary font-alfredinoSemirounded uppercase ">
                  Coming Soon!
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setRecievingMethod("Pickup");
                  setIsRecievingMethodModalShow(false);
                  if (
                    !recievingMethod &&
                    (segments.includes("home") ||
                      segments.includes("(rewards)") ||
                      segments.includes("(profile)"))
                  ) {
                    router.navigate("/order");
                  }
                }}
                className="flex flex-col items-center flex-1">
                <Image
                  source={require("@/assets/images/icons/pickup.png")}
                  className="self-center h-44 w-44"
                  resizeMode="contain"
                />
                <Text className="text-2xl text-primary font-alfredinoSemirounded">
                  Pickup
                </Text>
              </Pressable>
            </View>
          </Animated.View>
        </SafeAreaView>
      )}
    </RecievingMethodContext.Provider>
  );
};

const useRecievingMethod = () => {
  const context = useContext(RecievingMethodContext);
  if (!context) {
    throw new Error(
      "useRecievingMethod must be used within a RecievingMethodProvider"
    );
  }
  return context;
};

export default useRecievingMethod;
