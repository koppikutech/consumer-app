import { View, Text, Pressable } from "react-native";
import React, { useCallback } from "react";
import { Feather } from "@expo/vector-icons";
import useColorPalette from "@/hooks/useColorPalette";
import { useOrderStore } from "@/store/order.store";
import useCartStore from "@/store/cart.store";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const CartInfoTabBar = () => {
  const { bottom } = useSafeAreaInsets();
  const color = useColorPalette();
  const { setIsOrderConfirmationModalShow } = useOrderStore();
  const { cart } = useCartStore();

  const formatCartItem = useCallback(() => {
    const itemCount = cart.cart.reduce((sum, item) => sum + item.quantity, 0);
    switch (itemCount) {
      case 0:
        return "No items";
      case 1:
        return `1 item`;
      default:
        return `${itemCount} items`;
    }
  }, [cart]);

  const cartIsNotEmpty = useCallback(() => {
    return cart.cart.length > 0;
  }, [cart]);

  const formatTotal = useCallback(() => {
    return `RM ${+cart.total.toFixed(2)}`;
  }, [cart]);

  return (
    <View
      className="flex flex-row rounded-full bg-primary-200 self-center absolute left-[30px] right-[30px]"
      style={{
        bottom,
      }}>
      <View
        className={`flex flex-row items-center w-full ${
          !cartIsNotEmpty() && "p-6"
        }`}>
        <View
          className={`flex flex-row items-center justify-center px-4 ${
            cartIsNotEmpty() ? "flex-2" : "flex-1"
          }`}>
          <Feather
            name="shopping-bag"
            size={24}
            color={color.primary.DEFAULT}
          />
          <Text className="text-base ml-2 font-alfredinoSemirounded text-primary">
            {formatCartItem()} • {formatTotal()}
          </Text>
        </View>
        {cartIsNotEmpty() && (
          <Pressable
            className={`flex flex-row items-center justify-center bg-primary rounded-full flex-1 ${
              cart.cart.length > 0 && "p-6"
            }`}
            onPress={() => setIsOrderConfirmationModalShow(true)}
            disabled={!cartIsNotEmpty()}>
            <View className="flex flex-row items-center">
              <Text className="text-base text-white font-alfredinoSemirounded">
                CONTINUE
              </Text>
              <Feather name="chevron-right" size={24} color="#fff" />
            </View>
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default CartInfoTabBar;
