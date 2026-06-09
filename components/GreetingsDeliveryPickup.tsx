import { View, Text, Image, Pressable, LayoutRectangle } from "react-native";
import React from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useOrderStore } from "@/store/order.store";
import { router } from "expo-router";
import { useTabsStore } from "@/store/tabs.store";

type GreetingsDeliveryPickupProps = {
  getLayout: (layout: LayoutRectangle) => void;
};

const GreetingsDeliveryPickup = ({
  getLayout,
}: GreetingsDeliveryPickupProps) => {
  const { setRecievingMethod } = useOrderStore();
  const { setActiveTab } = useTabsStore();

  const onMethodPress = (method: "Delivery" | "Pickup") => {
    setRecievingMethod(method);
    router.navigate("/order");
    setActiveTab("order");
  };

  return (
    <LinearGradient
      onLayout={({ nativeEvent }) => getLayout(nativeEvent.layout)}
      className="mx-container bg-white border border-primary-200 px-4 pb-4 rounded-xl mb-4"
      style={{
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
        elevation: 3,
      }}
      colors={["white", "#EDF3E7"]}
      start={[0.5, 0.5]}>
      <View className="flex flex-row gap-4">
        <Pressable
          onPress={() => alert("Coming Soon!")}
          className="flex-1 opacity-50">
          <Image
            source={require("@/assets/images/icons/delivery.png")}
            className="self-center h-44 w-44"
            resizeMode="contain"
          />
          <Text className="text-center text-2xl text-primary font-alfredinoSemirounded uppercase -mt-4">
            Delivery
          </Text>
          <Text className="text-center text-xs text-primary font-alfredinoSemirounded uppercase ">
            Coming Soon!
          </Text>
        </Pressable>
        <Pressable onPress={() => onMethodPress("Pickup")} className="flex-1">
          <Image
            source={require("@/assets/images/icons/pickup.png")}
            className="self-center h-44 w-44"
            resizeMode="contain"
          />
          <Text className="text-center text-2xl text-primary font-alfredinoSemirounded uppercase -mt-2">
            Pickup
          </Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
};

export default GreetingsDeliveryPickup;
