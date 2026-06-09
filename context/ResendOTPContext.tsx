import CustomButton from "@/components/CustomButton";
import { useBoolean } from "@/hooks/useBoolean";
import { OrderStore, useOrderStore } from "@/store/order.store";
import { useTabsStore } from "@/store/tabs.store";
import { router, useGlobalSearchParams } from "expo-router";
import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
  useRef,
} from "react";
import { Image, Pressable, Text, View, AppState } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import useGlobalRequest from "./RequestContext";
import { GenerateOTPResponse } from "@/types/OTP";
import { OTP } from "@/lib/endpoints";

type ResendOTPContextType = {
  isResendOTPModalShow: boolean;
  modalShow: () => void;
  modalHide: () => void;
  timer: number;
  setTimer: (timer: number) => void;
  isResendEnabled: boolean;
  setIsResendEnabled: (isResendEnabled: boolean) => void;
};

const ResendOTPContext = createContext<ResendOTPContextType | null>(null);

export const ResendOTPProvider = ({ children }: { children: ReactNode }) => {
  const { phoneNumber, countryCode, source, minutesExpire } =
    useGlobalSearchParams();
  const [isResendOTPModalShow, modalShow, modalHide] = useBoolean(false);
  const request = useGlobalRequest();

  const [timer, setTimer] = useState(0);
  const [isResendEnabled, setIsResendEnabled] = useState(true);
  const timerRef = useRef<NodeJS.Timeout>();
  const backgroundTimeRef = useRef<number>(Date.now());

  const modalPosition = useSharedValue(1000);
  const backdropOpacity = useSharedValue(0);

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: modalPosition.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const resendOTP = async (
    signal: AbortSignal,
    resendVia: "sms" | "whatsapp" = "whatsapp"
  ) => {
    const response = await request.post<GenerateOTPResponse>(
      resendVia === "sms" ? OTP.generateSMS : OTP.generateWhatsapp,
      {
        number: phoneNumber,
        country_code: countryCode,
      },
      {
        signal,
      }
    );
    if (!response.success) {
      return alert(response.errorMessage);
    }
    setTimer(Number(response?.data?.data?.min_expire || "1") * 60 || 60);
    setIsResendEnabled(false);
    modalHide();
  };

  const onResendOTP = async (resendVia: "sms" | "whatsapp" = "whatsapp") => {
    const controller = new AbortController();
    const { signal } = controller;

    await resendOTP(signal, resendVia);

    return () => controller.abort();
  };

  useEffect(() => {
    if (isResendOTPModalShow) {
      modalPosition.value = withTiming(0, { duration: 200 }); // Slide up
      backdropOpacity.value = withTiming(1, { duration: 200 }); // Fade in
    } else {
      modalPosition.value = withTiming(1000, { duration: 200 }); // Slide down
      backdropOpacity.value = withTiming(0, { duration: 200 }); // Fade out
    }
  }, [isResendOTPModalShow]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", nextAppState => {
      if (nextAppState === "active") {
        // App came to foreground
        const now = Date.now();
        const timePassed = Math.floor((now - backgroundTimeRef.current) / 1000);
        setTimer(prev => Math.max(0, prev - timePassed));
      } else if (nextAppState === "background") {
        // App went to background
        backgroundTimeRef.current = Date.now();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Start timer whenever OTP screen is mounted
  useEffect(() => {
    if (phoneNumber) {
      setTimer(Number(minutesExpire || "1") * 60 || 60);
      setIsResendEnabled(false);
    }
  }, [phoneNumber, minutesExpire]);

  useEffect(() => {
    if (timer === 0) {
      setIsResendEnabled(true);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      return;
    }

    timerRef.current = setInterval(() => {
      setTimer(prev => prev - 1);
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [timer]);

  return (
    <ResendOTPContext.Provider
      value={{
        isResendOTPModalShow,
        modalShow,
        modalHide,
        timer,
        setTimer,
        isResendEnabled,
        setIsResendEnabled,
      }}>
      {children}

      {isResendOTPModalShow && (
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
            <Pressable className="flex-1" onPress={modalHide} />
          </Animated.View>
          <Animated.View
            style={modalStyle}
            className="flex-1 border border-gray bg-white absolute bottom-0 left-0 right-0 p-container rounded-t-3xl">
            <Text className="text-base text-center text-primary font-alfredinoSemirounded mb-6">
              How would you like to resend the code?
            </Text>
            <View className="flex flex-col">
              <Pressable
                onPress={() => {
                  onResendOTP("sms");
                }}
                className="flex-1 bg-primary py-3 rounded-full mb-4">
                <Text className="text-sm text-white font-alfredinoSemirounded text-center">
                  Resend code via SMS
                </Text>
              </Pressable>

              <CustomButton
                title="Resend code via WhatsApp"
                handlePress={() => {
                  onResendOTP("whatsapp");
                }}
                containerStyles="bg-whatsapp"
                textStyles="font-alfredinoSemirounded text-sm"
                leftIcon={
                  <Image
                    source={require("@/assets/images/whatsapp_logo.png")}
                    className="self-center w-[30px] h-[30px]"
                    resizeMode="contain"
                  />
                }
              />
            </View>
          </Animated.View>
        </SafeAreaView>
      )}
    </ResendOTPContext.Provider>
  );
};

const useResentOTP = () => {
  const context = useContext(ResendOTPContext);
  if (!context) {
    throw new Error("useResentOTP must be used within a ResendOTPProvider");
  }
  return context;
};

export default useResentOTP;
