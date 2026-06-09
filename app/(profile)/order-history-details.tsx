import {
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";
import React, { useCallback } from "react";
import { router, useFocusEffect, useGlobalSearchParams } from "expo-router";
import useColorPalette from "@/hooks/useColorPalette";
import { useTabsUIStore } from "@/store/tabui.store";
import CustomButton from "@/components/CustomButton";
import useOrder from "@/hooks/useOrder";
import { LinearGradient } from "expo-linear-gradient";
import moment from "moment";
import useCart from "@/hooks/useCart";
import useLoading from "@/context/LoadingContext";
import { useFeatureStore } from "@/store/feature.store";

const SHADOW = {
  shadowColor: "#000",
  shadowOffset: {
    width: 0,
    height: 1,
  },
  shadowOpacity: 0.22,
  shadowRadius: 2.22,
  elevation: 3,
};

const OrderHistoryDetailsScreen = () => {
  const { id } = useGlobalSearchParams();
  const color = useColorPalette();
  const { setActiveTabUI } = useTabsUIStore();
  const { getOrderDetail, orderHistory, reOrderAgain } = useOrder();
  const { get } = useCart();
  const { isLoading } = useLoading();
  const { itemDiscount } = useFeatureStore();

  useFocusEffect(
    useCallback(() => {
      if (!Boolean(id)) return alert("Order not found. Please try again.");

      const controller = new AbortController();
      const { signal } = controller;

      getOrderDetail(+id, signal);

      return () => {
        controller.abort();
      };
    }, [])
  );

  return (
    <View className="flex-1 bg-primary-300">
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              if (!Boolean(id))
                return alert("Order not found. Please try again.");

              const controller = new AbortController();
              const { signal } = controller;

              getOrderDetail(+id, signal);

              return () => {
                controller.abort();
              };
            }}
            tintColor={color.primary.DEFAULT}
          />
        }
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 100,
          paddingHorizontal: 30,
          paddingTop:
            Platform.OS === "ios"
              ? 100
              : (StatusBar.currentHeight as number) + 20,
        }}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}>
        <View className="flex flex-row items-center justify-between">
          <View className="px-6 py-1 bg-primary-900 rounded-full self-start">
            <Text className="text-primary text-base font-alfredinoSemirounded">
              {orderHistory?.order_type_code === "P" ? "Pickup" : "Delivery"} •{" "}
              {orderHistory?.zeoniq_ref_id ?? "#000000"}
            </Text>
          </View>
        </View>

        <View className="flex flex-row items-start">
          <View className="flex-1">
            <Text className="text-white text-2xl font-alfredinoSemirounded">
              {orderHistory?.loc_name || "Location Name"}
            </Text>
            <Text className="text-sm text-white font-jostRegular">
              {orderHistory?.loc_address || "Location Address"}
            </Text>
          </View>
          <View className="flex-1">
            {orderHistory?.order_type_code === "P" ? (
              <Image
                source={require("@/assets/images/icons/pickup.png")}
                className="self-end h-28 w-28"
                resizeMode="contain"
              />
            ) : (
              <Image
                source={require("@/assets/images/icons/delivery.png")}
                className="self-end h-28 w-28"
                resizeMode="contain"
              />
            )}
          </View>
        </View>

        <View
          className="bg-white rounded-3xl rounded-b-3xl mt-4"
          style={SHADOW}>
          <View className="px-4 pt-4">
            <Text className="text-primary text-start text-xl font-alfredinoSemirounded uppercase">
              Thank you for your order
            </Text>

            <Text className="text-primary text-start text-sm font-jostMedium">
              You earned {(orderHistory?.advcdo_earned_points || 0) / 100}{" "}
              points!
            </Text>
            <Text className="text-primary text-start text-xs font-jostRegular">
              {moment(orderHistory?.created_at).format("LLLL")}
            </Text>
          </View>

          <LinearGradient
            colors={["#FCF1E4", "#F7FFEF"]}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={{
              borderRadius: 9999,
              position: "absolute",
              bottom: 0,
              width: "100%",
              height: "35%",
            }}
          />

          <View className="flex flex-row items-end justify-center">
            <Image
              source={require("@/assets/images/icons/order-success-1.png")}
              className="self-center h-10 w-10 -mb-8"
              resizeMode="contain"
            />
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginLeft: 12,
                marginRight: -12,
                marginBottom: 28,
              }}>
              {Array.from({ length: 10 }).map((_, index) => (
                <View
                  key={index}
                  style={{
                    width: 5,
                    height: 2,
                    backgroundColor: color.primary.DEFAULT,
                    marginRight: 3,
                  }}
                />
              ))}
            </View>
            <Image
              source={require("@/assets/images/icons/order-success-2.png")}
              className="self-center h-24 w-20"
              resizeMode="cover"
            />
          </View>
        </View>

        <View className="bg-white rounded-3xl p-6 mt-4" style={SHADOW}>
          <View className="flex flex-row items-center justify-between">
            <Text className="text-primary text-center text-sm font-jostMedium mb-2">
              Total
            </Text>
            <Text className="text-primary text-center text-xl font-alfredinoSemirounded uppercase mb-2">
              RM {parseFloat(orderHistory?.total_amount || "0").toFixed(2)}
            </Text>
          </View>

          <View className="h-[1px] bg-primary my-2" />

          <View>
            {(orderHistory?.items || []).map(item => {
              const totalAmount =
                parseFloat(item?.net_amount || "0") +
                parseFloat(item?.tax_amount || "0");

              return (
                <View
                  key={item.id}
                  className="flex flex-row items-start rounded-xl py-2">
                  <View className="bg-white border border-primary p-1 rounded-full w-6 h-6 flex justify-center items-center">
                    <Text className="text-xs text-primary font-jostMedium">
                      {item?.quantity}
                    </Text>
                  </View>

                  <View className="ml-2 flex-1">
                    <View className="flex flex-row items-start">
                      <View className="flex-1">
                        <Text className="text-sm text-primary font-alfredinoSemirounded uppercase">
                          {item?.line_desc}
                        </Text>
                        {Boolean(item.modifiers) && (
                          <Text className="text-xs text-primary font-jostRegular">
                            {(item.modifiers || [])
                              .map(modifier => modifier?.modifier_title)
                              .join(", ")}
                          </Text>
                        )}
                      </View>

                      <Text className="text-sm text-primary font-jostMedium">
                        RM {(totalAmount || 0).toFixed(2)}
                      </Text>
                    </View>
                    {Boolean(item?.item_discount_code) &&
                      itemDiscount &&
                      Boolean(Number(item?.item_discount || "0")) && (
                        <View className="flex flex-row items-center">
                          <View className="flex-1">
                            <Text className="text-xs text-primary font-jostRegular">
                              {item?.item_discount_code || "-"}
                            </Text>
                          </View>

                          <Text className="text-xs text-primary font-jostMedium">
                            -RM {Number(item?.item_discount || "0").toFixed(2)}
                          </Text>
                        </View>
                      )}
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      <View className="absolute bottom-6 left-[30px] right-[30px]">
        <CustomButton
          title="Reorder"
          textStyles="font-alfredinoSemirounded uppercase"
          handlePress={async () => {
            if (!Boolean(id))
              return alert("Order not found. Please try again.");

            const controller = new AbortController();
            const { signal } = controller;

            await reOrderAgain(+id, signal);
            await get(signal);

            router.replace("/(checkout)");

            itemDiscount
              ? router.replace("/(checkout-new)")
              : router.replace("/(checkout)");

            return () => {
              controller.abort();
            };
          }}
          containerStyles="mb-2"
        />

        <CustomButton
          title="Back"
          textStyles="font-alfredinoSemirounded uppercase text-primary"
          handlePress={() => router.back()}
          containerStyles="bg-white"
        />
      </View>
    </View>
  );
};

export default OrderHistoryDetailsScreen;
