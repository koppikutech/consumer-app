import CustomButton from "@/components/CustomButton";
import { useBoolean } from "@/hooks/useBoolean";
import useCart from "@/hooks/useCart";
import { router } from "expo-router";
import { createContext, ReactNode, useContext, useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

type ClearOrderWarningContextType = {
  showWarning: () => void;
  hideWarning: () => void;
  isYes: boolean;
};

const ClearOrderWarningContext =
  createContext<ClearOrderWarningContextType | null>(null);

export const ClearOrderWarningProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [isWarningShow, showWarning, hideWarning] = useBoolean();
  const [isYes, onYes, offYes] = useBoolean();
  const { remove: clearCart } = useCart();

  const modalPosition = useSharedValue(1000);
  const backdropOpacity = useSharedValue(0);

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: modalPosition.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  useEffect(() => {
    if (isWarningShow) {
      modalPosition.value = withTiming(0, { duration: 200 }); // Slide up
      backdropOpacity.value = withTiming(1, { duration: 200 }); // Fade in
    } else {
      modalPosition.value = withTiming(1000, { duration: 200 }); // Slide down
      backdropOpacity.value = withTiming(0, { duration: 200 }); // Fade out
    }
    // modalPosition.value = withTiming(0, { duration: 200 }); // Slide up
    // backdropOpacity.value = withTiming(1, { duration: 200 }); // Fade in
  }, [isWarningShow]);

  useEffect(() => {
    if (!isYes) return;

    const fetch = async () => {
      await clearCart();
      offYes();
    };

    fetch();
    router.replace("/order");
  }, [isYes]);

  return (
    <ClearOrderWarningContext.Provider
      value={{
        isYes,
        showWarning,
        hideWarning,
      }}>
      {children}

      {isWarningShow && (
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
            <Pressable className="flex-1" onPress={hideWarning} />
          </Animated.View>
          <Animated.View
            style={modalStyle}
            className="flex-1 border border-gray bg-white absolute bottom-0 left-0 right-0 p-container rounded-t-3xl">
            <Text className="text-2xl text-center text-red-500 font-alfredinoSemirounded uppercase">
              Warning
            </Text>
            <View className="mt-4">
              <Text className="text-base text-center text-primary font-jostRegular">
                Selecting a new location will clear your current order. Are you
                sure you want to continue?
              </Text>
              <CustomButton
                containerStyles="w-full mt-4"
                title="Yes, clear my order"
                textStyles="font-alfredinoSemirounded uppercase text-base"
                handlePress={() => {
                  onYes();
                  hideWarning();
                }}
              />
            </View>
          </Animated.View>
        </SafeAreaView>
      )}
    </ClearOrderWarningContext.Provider>
  );
};

const useClearOrderWarning = () => {
  const context = useContext(ClearOrderWarningContext);
  if (!context) {
    throw new Error(
      "useClearOrderWarning must be used within a RecievingMethodProvider"
    );
  }
  return context;
};

export default useClearOrderWarning;
