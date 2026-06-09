import {
  View,
  Text,
  Pressable,
  ScrollView,
  FlatList,
  RefreshControl,
  Alert,
} from "react-native";
import React, { useEffect, useState } from "react";
import { Image } from "react-native";
import { router, useGlobalSearchParams } from "expo-router";
import Icon from "@/components/Icon";
import useColorPalette from "@/hooks/useColorPalette";
import useTabBar from "@/context/TabBarContext";
import useGlobalRequest from "@/context/RequestContext";
import { PRODUCT } from "@/lib/endpoints";
import ProductType from "@/types/Model/ProductType";
import { useAuthStore } from "@/store/auth.store";
import useCartStore from "@/store/cart.store";
import useProduct from "@/components/AppProduct/hooks/useProduct";
import { AntDesign, MaterialCommunityIcons } from "@expo/vector-icons";
import useLoading from "@/context/LoadingContext";
import analytics from "@/services/firebase-analytics";
import { generateFirebaseItem } from "@/utils";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ProductScreen = () => {
  const { bottom } = useSafeAreaInsets();
  const { ItemCode } = useGlobalSearchParams();
  const color = useColorPalette();
  const { customerId } = useAuthStore();
  const { setActiveTabUI } = useTabBar();
  const { isLoading } = useLoading();
  const request = useGlobalRequest();
  const [productData, setProductData] = useState<ProductType | null>(null);
  const {
    cartPayload,
    setUserId,
    setItemCode,
    setItemTitle,
    setBasePrice,
    clearModifiersPayload,
    setModifierGroupThatIsRequired,
    setQuantityPayload,
  } = useCartStore();

  const { onPressModifierGrps, onChangeQuantity } = useProduct();

  const getProduct = async (signal: AbortSignal) => {
    if (!customerId)
      return alert("Customer ID not found. Please re-login and try again.");
    const response = await request.get<ProductType>(
      PRODUCT.details(ItemCode as string) + "?customer_id=" + customerId,
      {
        signal,
      }
    );

    if (response.isCancel) {
      alert(response.errorMessage);
      router.back();
      return;
    }
    if (!response.success)
      return Alert.alert("Something went wrong", response.errorMessage, [
        {
          onPress: () => router.back(),
          text: "Ok",
        },
      ]);

    //log to firebase
    const items = generateFirebaseItem(response.data?.data);
    await analytics().logViewItem({
      currency: "RM",
      value: items?.price,
      items: [items],
    });
    await analytics().logScreenView({
      screen_class: "Menu Item Screen",
      screen_name: "Menu Item Screen",
    });

    setProductData(response.data?.data);
  };

  useEffect(() => {
    if (!productData) return;
    if (!customerId)
      return alert("Customer ID not found. Please re-login and try again.");
    setUserId(customerId);
    setItemCode(productData.code);
    setItemTitle(productData.name);
    setBasePrice(Number(productData.price));
    setQuantityPayload(1);

    const requiredModifierGroups = productData.modifier_groups
      ?.filter(group => group?.min_selection > 0)
      .map(group => group.code);

    setModifierGroupThatIsRequired(requiredModifierGroups);

    //find all the groups that is required, and select their first option by default
    const requiredGroups = productData.modifier_groups
      ?.filter(group => group?.min_selection > 0)
      .map(group => group);

    if (requiredGroups.length > 0) {
      requiredGroups.forEach(group => {
        if (group.modifiers.length > 0) {
          onPressModifierGrps(group, group.modifiers[0]);
        }
      });
    }

    return () => {
      clearModifiersPayload();
      setQuantityPayload(1);
    };
  }, [productData, customerId]);

  useEffect(() => {
    if (!ItemCode) return alert("ItemCode not found!");
    const controller = new AbortController();
    getProduct(controller.signal);
    return () => controller.abort();
  }, [ItemCode]);

  return (
    <View className="flex-1 bg-secondary-100 relative">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
        }}
        overScrollMode="never"
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              const controller = new AbortController();
              const { signal } = controller;

              getProduct(signal);

              return () => {
                controller.abort();
              };
            }}
            tintColor={color.primary.DEFAULT}
          />
        }>
        {/* Back button */}
        <Pressable
          className="bg-secondary-300 flex flex-row items-center rounded-full p-2 absolute z-10 left-[30px] top-[50px]"
          onPress={() => {
            setActiveTabUI("tabbar");
            router.back();
          }}>
          <Icon name="ArrowLeft" size={24} color={color.primary.DEFAULT} />
        </Pressable>
        <View className="flex flex-col items-center px-container pb-container bg-[#FFFCF8] rounded-b-[60px] pt-20">
          <Text className="text-3xl text-primary text-center uppercase font-alfredinoSemirounded z-10 w-3/4">
            {productData?.name}
          </Text>
          <Text className="text-xl text-primary text-center uppercase font-alfredinoSemirounded z-10 w-3/4">
            RM {productData?.price}
          </Text>
          {Boolean(productData?.description) && (
            <Text className="text-sm text-primary text-center font-jostRegular z-10 my-4">
              {productData?.description}
            </Text>
          )}
          {Boolean(productData?.thumbnail) ? (
            <Image
              source={{
                uri: productData?.thumbnail,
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
          {productData?.modifier_groups
            .sort((a, b) => a.sequence_number - b.sequence_number)
            .map(group => (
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
                    group.modifiers
                      .sort((a, b) => a.sequence_number - b.sequence_number)
                      .map(item => (
                        <Pressable
                          key={item.id}
                          className="flex items-start justify-center rounded-3xl bg-[#FFFCF8] p-2 m-1"
                          style={{
                            opacity: item.status === "A" ? 1 : 0.5,
                            backgroundColor: cartPayload.modifiers.find(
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

export default ProductScreen;
