import { Image, Pressable, ScrollView, Text, View } from "react-native";
import React from "react";
import { router } from "expo-router";
import Icon from "@/components/Icon";
import useColorPalette from "@/hooks/useColorPalette";
import { useTabsUIStore } from "@/store/tabui.store";
import { FontAwesome6 } from "@expo/vector-icons";
import { usePaymentMethod } from "@/store/payment-method.store";
import OnlineBankingSelect from "@/components/OnlineBankingSelect";
import CreditDebitCardSelect from "@/components/CreditDebitCardSelect";

const PAYMENT_OPTIONS = [
  {
    id: "cash",
    name: "Cash",
    icon: (props: any) => (
      <FontAwesome6 name="money-bill" size={24} {...props} />
    ),
  },
  {
    id: "touchngo",
    name: "Touch n ‘GO EWallet",
    icon: () => (
      <Image
        source={require("@/assets/images/icons/touchngo-logo.png")}
        className="w-6 h-6"
        resizeMode="contain"
      />
    ),
  },
  {
    id: "grabpay",
    name: "GrabPay",
    icon: () => (
      <Image
        source={require("@/assets/images/icons/grabpay-logo.png")}
        className="w-6 h-6"
        resizeMode="contain"
      />
    ),
  },
  {
    id: "boost",
    name: "Boost",
    icon: () => (
      <Image
        source={require("@/assets/images/icons/boost-logo.png")}
        className="w-6 h-6"
        resizeMode="contain"
      />
    ),
  },
] as const;

const PaymentMethodScreen = () => {
  const color = useColorPalette();
  const { setActiveTabUI } = useTabsUIStore();
  const { setPaymentMethod, paymentMethod } = usePaymentMethod();

  return (
    <View className="flex-1 bg-white">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 100,
        }}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}>
        <View
          className="flex flex-row items-center justify-center px-container pt-16 pb-4 bg-primary-800 mb-8"
          style={{
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 1,
            },
            shadowOpacity: 0.22,
            shadowRadius: 2.22,
            elevation: 3,
          }}>
          <Pressable
            className="flex flex-row items-center bg-primary-700 rounded-full p-2"
            onPress={() => {
              router.back();
              setActiveTabUI("checkout");
            }}>
            <Icon name="ArrowLeft" size={20} color={color.primary.DEFAULT} />
          </Pressable>

          <Text className="text-base text-primary font-jostMedium flex-1 text-center">
            Payment Method
          </Text>
        </View>

        {PAYMENT_OPTIONS.map((option, index) => (
          <Pressable
            key={index}
            className="flex flex-row items-center mb-4 mx-container bg-white rounded-xl py-6 px-4"
            onPress={() => setPaymentMethod(option.id)}
            style={{
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 1,
              },
              shadowOpacity: 0.22,
              shadowRadius: 2.22,
              elevation: 3,
            }}>
            <View className="flex flex-col justify-center w-[90%]">
              <View className="flex flex-row items-center">
                <option.icon color={color.primary[300]} />
                <Text className="text-sm text-primary font-jostRegular ml-4">
                  {option.name}
                </Text>
              </View>
            </View>
            {paymentMethod === option.id ? (
              <View className="w-4 h-4 border-4 border-primary rounded-full" />
            ) : (
              <View className="w-5 h-5 border-2 border-primary rounded-full" />
            )}
          </Pressable>
        ))}
        <OnlineBankingSelect
          onSelectOption={option => alert("Selected option: " + option)}
        />
        <CreditDebitCardSelect
          onSelectOption={option => alert("Selected option: " + option)}
        />
      </ScrollView>
    </View>
  );
};

export default PaymentMethodScreen;
