import PhoneNumberInput from "@/components/PhoneNumberInput";
import useLoading from "@/context/LoadingContext";
import useGlobalRequest from "@/context/RequestContext";
import { OTP } from "@/lib/endpoints";
import analytics from "@/services/firebase-analytics";
import { useAuthStore } from "@/store/auth.store";
import { GenerateOTPResponse } from "@/types/OTP";
import { A } from "@expo/html-elements";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Image, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const { isLoading } = useLoading();
  const request = useGlobalRequest();
  const { setCustomerId, setPhoneNumber, setIsAuthenticated, setCustomerInfo } =
    useAuthStore();
  const [countryCode, setCountryCode] = useState<string>("60");
  const [phoneNumber, setphoneNumber] = useState<string>("");
  const [isButtonDisabled, setIsButtonDisabled] = useState<boolean>(true);

  const handlePhoneNumberChange = (text: string) => {
    setphoneNumber(text);

    setIsButtonDisabled(!(text.length >= 8));
  };

  const submit = async (signal: AbortSignal) => {
    if (!phoneNumber) return alert("Phone number is required");
    if (!countryCode) return alert("Country code is required");

    // Remove all leading zeros from phoneNumber
    const sanitizedPhoneNumber = phoneNumber.replace(/^0+/, "");

    const response = await request.post<GenerateOTPResponse>(
      OTP.generateWhatsapp,
      {
        number: sanitizedPhoneNumber,
        country_code: countryCode,
      },
      {
        signal,
      }
    );

    if (!response.success) {
      return alert(response.errorMessage);
    }

    return router.replace({
      pathname: "/otp",
      params: {
        phoneNumber: sanitizedPhoneNumber,
        countryCode,
        minutesExpire: response?.data?.data?.min_expire,
      },
    });
  };

  const onSubmit = async () => {
    if (phoneNumber === "0155555555" || phoneNumber === "155555555") {
      //!This one is for tester of the apple store and playstore
      setCustomerId(3);
      setPhoneNumber("9453704592");
      setIsAuthenticated(true);
      return router.replace("/home");
    }
    const controller = new AbortController();
    const { signal } = controller;

    await submit(signal);

    return () => controller.abort();
  };

  useFocusEffect(
    useCallback(() => {
      const logFirebase = async () => {
        //log to firebase
        await analytics().logScreenView({
          screen_class: "Login Screen",
          screen_name: "Login Screen",
        });
      };
    }, [])
  );

  return (
    <SafeAreaView className="p-container flex-1 bg-primary-300">
      <View className="flex-1 flex justify-center">
        <Image
          source={require("@/assets/images/App-Hand-Logo-2.png")}
          className="h-44 self-center mb-8"
          resizeMode="contain"
        />

        <PhoneNumberInput
          title="Phone number"
          value={phoneNumber}
          placeholder="Enter your phone number"
          countryCodeValue={setCountryCode}
          handleChangeText={handlePhoneNumberChange}
        />

        <Pressable
          className={`mt-6 py-2 rounded-full flex flex-row items-center justify-center ${
            isButtonDisabled ? "bg-primary-200" : "bg-primary"
          }`}
          onPress={onSubmit}
          disabled={isButtonDisabled || isLoading}>
          <Text className="text-white text-xl font-alfredinoSemirounded uppercase">
            Continue with
          </Text>
          <Image
            source={require("@/assets/images/icons/whatsapp-btn.png")}
            className="w-[126px] h-[29px] ml-2"
            resizeMode="contain"
          />
        </Pressable>

        {/* <View className="mt-6 py-2 flex flex-row items-center justify-center">
        <Text className="text-white text-xl font-alfredinoSemirounded uppercase">
          <A href="https://koppiku.com/menu/">View Menu</A>
        </Text>
      </View> */}

        <Pressable
          className="mt-6 py-2 flex flex-row items-center justify-center"
          onPress={() => {
            setCustomerId(1);
            setCustomerInfo(null);
            setIsAuthenticated(false);
            // setPhoneNumber("9453704592");

            router.replace("/home");
            return;
          }}>
          <Text className="text-white text-xl font-alfredinoSemirounded uppercase">
            Skip
          </Text>
        </Pressable>
      </View>

      <Text className="text-center mt-6 text-base text-white font-jostRegular absolute left-[30px] right-[30px] bottom-[30px]">
        By continuing, you agree to Koppiku{" "}
        <A
          style={{
            color: "#FFFFFF",
            textDecorationLine: "underline",
            fontFamily: "Jost-Bold",
          }}
          href="https://koppiku.com/wp-content/uploads/2025/02/Koppiku-Terms-of-Use.pdf">
          Terms of {"\n"} Use
        </A>{" "}
        and{" "}
        <A
          style={{
            color: "#FFFFFF",
            textDecorationLine: "underline",
            fontFamily: "Jost-Bold",
          }}
          href="https://koppiku.com/wp-content/uploads/2025/02/Koppiku-Customer-Privacy-Policy.pdf">
          Privacy Policy
        </A>
      </Text>
    </SafeAreaView>
  );
}
