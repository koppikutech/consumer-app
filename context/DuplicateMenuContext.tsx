import { useBoolean } from "@/hooks/useBoolean";
import { createContext, useContext, useEffect, useState } from "react";
import useGlobalRequest from "./RequestContext";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Image, Pressable, SafeAreaView, Text, View } from "react-native";
import { Cart } from "@/types/Model/Cart/CartDetailsType";
import useCart from "@/hooks/useCart";
import useCartStore from "@/store/cart.store";
import { useAuthStore } from "@/store/auth.store";

type DuplicateMenuContextType = {
  isDuplicateMenuModalShow: boolean;
  modalShow: () => void;
  modalHide: () => void;
  menuItemCode: string;
  setMenuItemCode: (itemCode: string) => void;
};

const DuplicateMenuContext = createContext<
  DuplicateMenuContextType | undefined
>(undefined);

export const DuplicateMenuProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [menuItemCode, setMenuItemCode] = useState<string>("");
  const [duplicateItem, setDuplicateItem] = useState<Cart | null>(null);

  const [isDuplicateMenuModalShow, modalShow, modalHide] = useBoolean(false);
  const request = useGlobalRequest();
  const { customerId } = useAuthStore();
  const { getItemOnCart, add } = useCart();
  const {
    setUserId,
    setItemCode,
    setItemTitle,
    setBasePrice,
    setQuantityPayload,
    setModifiersPayload,
  } = useCartStore();

  const modalPosition = useSharedValue(1000);
  const backdropOpacity = useSharedValue(0);

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: modalPosition.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const onMakeAnother = async () => {
    const controller = new AbortController();

    modalHide();
    if (!duplicateItem) return alert("Item not found!");
    if (!customerId) return alert("Customer ID not found!");

    setUserId(customerId);
    setItemCode(duplicateItem?.item_code || "");
    setItemTitle(duplicateItem?.item_title || "");
    setBasePrice(+duplicateItem?.base_price || 0);
    setQuantityPayload(1);
    const modifiers = (duplicateItem?.modifiers || []).map(modifier => ({
      group_code: modifier.modifier_group_code,
      group_title: modifier.modifier_group_title,
      code: modifier.modifier_code,
      title: modifier.modifier_title,
      price: +modifier.price,
    }));
    setModifiersPayload(modifiers);

    const response = await add(controller.signal);
    console.log(response);

    if (!Boolean(response)) {
      return controller.abort();
    }

    alert(response?.message || "Item added to cart successfully");
  };

  useEffect(() => {
    if (!menuItemCode) return;
    const item = getItemOnCart(menuItemCode);
    if (!item) return;
    setDuplicateItem(item);
  }, [menuItemCode, isDuplicateMenuModalShow]);

  useEffect(() => {
    if (isDuplicateMenuModalShow) {
      modalPosition.value = withTiming(0, { duration: 200 }); // Slide up
      backdropOpacity.value = withTiming(1, { duration: 200 }); // Fade in
    } else {
      modalPosition.value = withTiming(1000, { duration: 200 }); // Slide down
      backdropOpacity.value = withTiming(0, { duration: 200 }); // Fade out
    }
  }, [isDuplicateMenuModalShow]);

  return (
    <DuplicateMenuContext.Provider
      value={{
        isDuplicateMenuModalShow,
        modalShow,
        modalHide,
        menuItemCode,
        setMenuItemCode,
      }}>
      {children}

      {isDuplicateMenuModalShow && (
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
            <Pressable className="flex-1" onPress={modalHide} />
          </Animated.View>
          <Animated.View
            style={modalStyle}
            className="flex-1 border border-gray bg-white absolute bottom-0 left-0 right-0 p-container rounded-t-3xl">
            <View className="flex flex-row items-center w-full">
              <Image
                source={{
                  uri: duplicateItem?.thumbnail?.image_url,
                  cache: "force-cache",
                }}
                style={{
                  width: 100,
                  height: 100,
                  alignSelf: "center",
                  marginTop: -25,
                  marginBottom: 8,
                }}
                resizeMode="contain"
              />

              <View className="flex-1">
                <Text className="text-xl text-primary font-alfredinoSemirounded uppercase -mt-2">
                  {duplicateItem?.item_title}
                </Text>
                {Boolean(duplicateItem?.modifiers.length) && (
                  <Text className="text-xs text-primary font-jostRegular mt-1">
                    {duplicateItem?.modifiers
                      .map(modifier => modifier.modifier_title)
                      .join(", ")}
                  </Text>
                )}
                <Text className="text-base text-primary font-jostMedium">
                  RM {duplicateItem?.total_price}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onMakeAnother}
              className="bg-primary py-3 rounded-full mt-4">
              <Text className="text-base text-white font-alfredinoSemirounded text-center">
                Make another
              </Text>
            </Pressable>
          </Animated.View>
        </SafeAreaView>
      )}
    </DuplicateMenuContext.Provider>
  );
};

const useDuplicateMenu = () => {
  const context = useContext(DuplicateMenuContext);
  if (context === undefined) {
    throw new Error(
      "useDuplicateMenu must be used within a DuplicateMenuProvider"
    );
  }
  return context;
};

export default useDuplicateMenu;
