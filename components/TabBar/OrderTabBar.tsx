import { View, Text, Pressable } from "react-native";
import React from "react";
import { Feather, FontAwesome6 } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTabsUIStore } from "@/store/tabui.store";
import useCartStore from "@/store/cart.store";
import useCart from "@/hooks/useCart";
import useColorPalette from "@/hooks/useColorPalette";
import useProduct from "../AppProduct/hooks/useProduct";
import { useAuthStore } from "@/store/auth.store";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const OrderTabBar = () => {
  const { bottom } = useSafeAreaInsets();
  const setActiveTabUI = useTabsUIStore(state => state.setActiveTabUI);
  const { add } = useCart();
  const { getTotalPrice, cartPayload, modifierGroupThatIsRequired } =
    useCartStore();
  const { onChangeQuantity } = useProduct();
  const color = useColorPalette();
  const { isAuthenticated } = useAuthStore();

  return (
    <View
      className="flex flex-row rounded-full bg-primary-200 self-center absolute left-[30px] right-[30px]"
      style={{
        bottom,
      }}>
      <View className="flex flex-row items-center w-full">
        <View className="flex flex-row justify-evenly items-center flex-1">
          <Pressable
            onPress={() => onChangeQuantity("deduct")}
            className="flex items-center justify-center bg-white w-8 h-8 rounded-full mx-3">
            <FontAwesome6
              name="minus"
              size={16}
              color={
                cartPayload.quantity === 1
                  ? color.gray.DEFAULT
                  : color.primary.DEFAULT
              }
            />
          </Pressable>
          <Text className="text-2xl text-center font-alfredinoSemirounded text-primary">
            {cartPayload.quantity || 0}
          </Text>

          <Pressable
            onPress={() => onChangeQuantity("add")}
            className="flex items-center justify-center bg-white w-8 h-8 rounded-full mx-3">
            <FontAwesome6 name="plus" size={16} />
          </Pressable>
        </View>

        <Pressable
          className="flex flex-row items-center justify-center bg-primary rounded-full py-4 flex-1"
          onPress={async () => {
            if (!isAuthenticated) {
              router.replace("/login");
              return;
            }

            const allModifiersIncluded = modifierGroupThatIsRequired.every(
              requiredModifier =>
                cartPayload?.modifiers.some(
                  modifier => modifier.group_code === requiredModifier
                )
            );

            if (!Boolean(allModifiersIncluded))
              return alert("You need to pick add-ons to proceed.");

            const controller = new AbortController();
            await add(controller.signal);
            setActiveTabUI("tabbar");
            router.replace("/order");
            return () => controller.abort();
          }}>
          <View className="">
            <Text className="text-base font-alfredinoSemirounded text-white text-center m-0 p-0">
              ADD TO BASKET {"\n"}
              <Text className="text-sm font-jostMedium text-white text-center  m-0 p-0">
                RM{getTotalPrice()}
              </Text>
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default OrderTabBar;
