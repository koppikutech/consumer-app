import { View, Text, Pressable } from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import OTPInput from "@/components/OTPInput";
import { router, useGlobalSearchParams } from "expo-router";
import { OTP } from "@/lib/endpoints";
import Icon from "@/components/Icon";
import { useTokenStore } from "@/store/token.store";
import { ValidateOTPResponse } from "@/types/OTP";
import useGlobalRequest from "@/context/RequestContext";
import useResentOTP from "@/context/ResendOTPContext";
import { useAuthStore } from "@/store/auth.store";
import analytics from "@/services/firebase-analytics";

const OTPScreen = () => {
  const { modalShow, timer, isResendEnabled } = useResentOTP();
  const request = useGlobalRequest();
  const { setToken } = useTokenStore();
  const {
    setPhoneNumber,
    setCustomerId,
    setCountryCode,
    setCustomerInfo,
    setIsAuthenticated,
  } = useAuthStore();
  const [otp, setOTP] = useState<number>(0);
  const { phoneNumber, countryCode } = useGlobalSearchParams();

  const getOTP = (otp: string[]) => {
    setOTP(+otp.join(""));
  };

  const validate = async (signal: AbortSignal) => {
    //!This one is for tester of the apple store and playstore
    if (otp === 7654) {
      setCustomerId(3);
      setPhoneNumber("9453704592");
      return router.replace("/home");
    }

    if (!phoneNumber) return alert("Phone number is required");
    if (!countryCode) return alert("Country code is required");

    const response = await request.post<ValidateOTPResponse>(
      OTP.validate,
      {
        number: phoneNumber,
        country_code: countryCode,
        whatsapp_otp: otp,
      },
      {
        signal,
      }
    );

    if (
      !response.success ||
      !Boolean(response.data.data?.token) ||
      !Boolean(response.data.data?.customer_info?.id)
    ) {
      return alert(response.errorMessage);
    }

    setToken(response.data.data?.token);
    setCustomerId(response.data.data?.customer_info?.id);
    setCustomerInfo(response.data.data?.customer_info);
    setPhoneNumber(phoneNumber as string);
    setCountryCode(countryCode as string);
    setIsAuthenticated(true);

    //log to firebase
    await analytics().logLogin({
      method: "whatsapp/sms",
    });
    return router.replace("/home");
  };
  const onResendOTP = async () => {
    if (!isResendEnabled) return;
    modalShow();
  };

  // Format the timer to MM:SS
  const formattedTime = `${String(Math.floor(timer / 60)).padStart(
    2,
    "0"
  )}:${String(timer % 60).padStart(2, "0")}`;

  useEffect(() => {
    const controller = new AbortController();

    if (otp.toString().length === 4) {
      validate(controller.signal);
    }

    const logFirebase = async () => {
      //log to firebase
      await analytics().logScreenView({
        screen_class: "OTP Screen",
        screen_name: "OTP Screen",
      });
    };

    logFirebase();

    return () => controller.abort();
  }, [otp]);

  return (
    <SafeAreaView className="flex-1 bg-primary-300 p-container">
      <Pressable
        onPress={() => router.replace("/login")}
        className="absolute top-14 left-6 z-10">
        <Icon name="ArrowLeft" size={24} color="#FFF" />
      </Pressable>

      <View className="flex flex-col gap-3 mt-12">
        <Text className="text-xl font-jostMedium text-center text-white">
          Verify Phone
        </Text>

        <Text className="text-base font-jostRegular text-center text-white">
          We sent a One-Time Password (OTP) to{"\n"}+{countryCode}
          {phoneNumber}
        </Text>
      </View>

      <OTPInput onChangeValue={getOTP} />

      <Text className="text-center text-jostMedium text-white text-base mt-6">
        Wait for {formattedTime}
      </Text>

      <Pressable
        onPress={onResendOTP}
        className="mt-2 self-center"
        disabled={!isResendEnabled}>
        <Text
          className={`text-base font-jostBold ${
            isResendEnabled ? "text-white" : "text-primary-200"
          }`}>
          Resend Code
        </Text>
      </Pressable>
    </SafeAreaView>
  );
};

export default OTPScreen;
