import { View, Text, Pressable, ScrollView, FlatList } from "react-native";
import React, { useEffect, useState } from "react";
import { Image } from "react-native";
import { router, useGlobalSearchParams } from "expo-router";
import Icon from "@/components/Icon";
import useColorPalette from "@/hooks/useColorPalette";
import useTabBar from "@/context/TabBarContext";
import useGlobalRequest from "@/context/RequestContext";
import { CART, PRODUCT } from "@/lib/endpoints";
import { useAuthStore } from "@/store/auth.store";
import useCartStore from "@/store/cart.store";
import useProduct from "@/components/AppProduct/hooks/useProduct";
import CartResponseType from "@/types/Response/CartResponseType";
import { Cart } from "@/types/Model/Cart/CartMenuItemType";
import { AntDesign, MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import analytics from "@/services/firebase-analytics";

const EditProductScreen = () => {
  const { Id } = useGlobalSearchParams();
  const { bottom } = useSafeAreaInsets();
  const color = useColorPalette();
  const { setActiveTabUI } = useTabBar();
  const request = useGlobalRequest();
  const [productData, setProductData] = useState<Cart | null>(null);
  const { customerId } = useAuthStore();

  const { onPressModifierGrps } = useProduct();
  const {
    cartPayload,
    setUserId,
    setItemCode,
    setItemTitle,
    setBasePrice,
    clearModifiersPayload,
    setModifiersPayload,
    setModifierGroupThatIsRequired,
    setQuantityPayload,
  } = useCartStore();

  const getProductOnCart = async (signal: AbortSignal) => {
    if (!Id) return alert("Item not found. Please try again");

    const response = await request.get<CartResponseType>(
      `${CART.details}?user_id=${customerId}`,
      {
        signal,
      }
    );

    if (!response.success) return alert(response.errorMessage);

    const item = (response.data?.cart || []).find(
      item => item?.id === Number(Id)
    );

    if (!item) return alert("Product not found. Please try again");

    //log to firebase
    await analytics().logScreenView({
      screen_class: "Edit Menu Item Screen",
      screen_name: "Edit Menu Item Screen",
    });

    setProductData(item);
  };

  useEffect(() => {
    if (!productData) return;
    if (!customerId) return alert("Customer ID not found!");
    setUserId(customerId);
    setItemCode(productData?.item_code);
    setItemTitle(productData?.item_title);
    setBasePrice(
      Number(productData?.base_price || "0") -
        Number(productData?.item_discount_amount || "0") -
        Number(productData?.transaction_discount_amount || "0")
    );
    setQuantityPayload(productData?.quantity);
    const productDataModifier = productData.modifiers.map(modifier => ({
      group_code: modifier.modifier_group_code,
      group_title: modifier.modifier_group_title,
      code: modifier.modifier_code,
      title: modifier.modifier_title,
      price: Number(modifier.price),
    }));
    clearModifiersPayload();
    setModifiersPayload(productDataModifier);

    const requiredModifierGroups = productData.product.modifier_groups
      ?.filter(group => group?.min_selection > 0)
      .map(group => group.code);

    setModifierGroupThatIsRequired(requiredModifierGroups);

    return () => {
      clearModifiersPayload();
    };
  }, [productData, customerId]);

  useEffect(() => {
    const controller = new AbortController();
    getProductOnCart(controller.signal);
    return () => controller.abort();
  }, [Id]);

  return (
    <View className="flex-1 bg-secondary-100 relative">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
        }}
        overScrollMode="never"
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}>
        <Pressable
          className="bg-secondary-300 flex flex-row items-center rounded-full p-2 absolute z-10 left-[30px] top-[50px]"
          onPress={() => {
            router.back();
            setActiveTabUI("tabbar");
          }}>
          <Icon name="ArrowLeft" size={24} color={color.primary.DEFAULT} />
        </Pressable>
        <View className="flex flex-col items-center px-container pb-container bg-[#FFFCF8] rounded-b-[60px] pt-20">
          <Text className="text-3xl text-primary text-center uppercase font-alfredinoSemirounded z-10 w-3/4">
            {productData?.product?.name}
          </Text>
          <Text className="text-xl text-primary text-center uppercase font-alfredinoSemirounded z-10 w-3/4">
            RM {productData?.base_price}
          </Text>
          {Boolean(productData?.product?.description) && (
            <Text className="text-sm text-primary text-center font-jostRegular z-10 my-4">
              {productData?.product?.description}
            </Text>
          )}
          {Boolean(productData?.thumbnail?.image_url) ? (
            <Image
              source={{
                uri: productData?.thumbnail?.image_url,
                cache: "force-cache",
              }}
              className="self-center w-full h-64 -mt-10"
              resizeMode="contain"
            />
          ) : (
            <View
              style={{
                justifyContent: "center",
                alignItems: "center",
                height: 256,
                width: "100%",
              }}>
              <MaterialCommunityIcons
                name="image-off"
                size={48}
                color="rgba(0,0,0,0.5)"
              />
            </View>
          )}
        </View>

        <View
          style={{
            marginBottom: bottom + 115,
          }}>
          {productData?.product?.modifier_groups?.map(group => (
            <View
              key={group.id}
              className="flex flex-col items-start mx-container mt-4">
              <View className="flex flex-row items-center flex-wrap">
                <Text className="text-base text-primary font-alfredinoSemirounded uppercase">
                  {group.title || "Modifier Group"}
                </Text>
                {Boolean(group?.min_selection) ? (
                  <Pressable
                    className="ml-2 flex flex-row items-center"
                    onPress={() =>
                      alert(
                        `You need to pick atleast ${group?.min_selection} ${
                          group.title || "Modifier Group"
                        }.`
                      )
                    }>
                    <Text className="opacity-50 text-xs font-jostRegular">
                      Pick {group?.min_selection}
                    </Text>
                  </Pressable>
                ) : (
                  <View className="ml-2 flex flex-row items-center">
                    <Text className="opacity-50 text-xs font-jostRegular">
                      Optional, max {group?.max_selection}
                    </Text>
                  </View>
                )}
              </View>

              <View className="flex flex-row justify-start flex-wrap gap-2 mt-2">
                {group.modifiers.length > 0 &&
                  group.modifiers.map(item => (
                    <Pressable
                      key={item.id}
                      className="flex items-start justify-center rounded-3xl bg-[#FFFCF8] p-2 m-1"
                      style={{
                        opacity: item.status === "A" ? 1 : 0.5,
                        backgroundColor: cartPayload?.modifiers.find(
                          modifier =>
                            modifier.code === item.code &&
                            modifier.group_code === group.code
                        )
                          ? color.primary.DEFAULT
                          : color.secondary[200],
                        flexBasis: "44%",
                      }}
                      onPress={() => onPressModifierGrps(group, item)}>
                      <Text
                        className="text-base font-alfredinoSemirounded uppercase self-center text-center"
                        style={{
                          color: cartPayload.modifiers.find(
                            modifier =>
                              modifier.code === item.code &&
                              modifier.group_code === group.code
                          )
                            ? color.secondary[200]
                            : color.primary.DEFAULT,
                        }}>
                        {item.title}
                      </Text>
                      {item.price_adjustment !== "0.00" && (
                        <Text
                          className="text-xs  font-jostRegular uppercase self-center text-center"
                          style={{
                            color: cartPayload.modifiers.find(
                              modifier =>
                                modifier.code === item.code &&
                                modifier.group_code === group.code
                            )
                              ? color.secondary[200]
                              : color.primary.DEFAULT,
                          }}>
                          + RM{item.price_adjustment}
                        </Text>
                      )}
                      {item.status !== "A" && (
                        <Text
                          className="text-xs font-jostRegular self-center text-center"
                          style={{
                            color: cartPayload.modifiers.find(
                              modifier =>
                                modifier.code === item.code &&
                                modifier.group_code === group.code
                            )
                              ? color.secondary[200]
                              : color.primary.DEFAULT,
                          }}>
                          Unavailable
                        </Text>
                      )}
                    </Pressable>
                  ))}
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default EditProductScreen;
