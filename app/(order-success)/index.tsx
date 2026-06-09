import {
  ActivityIndicator,
  Image,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useCallback, useRef, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import useColorPalette from "@/hooks/useColorPalette";
import { useTabsUIStore } from "@/store/tabui.store";
import CustomButton from "@/components/CustomButton";
import useOrder from "@/hooks/useOrder";
import { useTabsStore } from "@/store/tabs.store";
import { LinearGradient } from "expo-linear-gradient";
import moment from "moment";
import useRequestReview from "@/context/RequestReviewContext";
import analytics from "@/services/firebase-analytics";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { Share2 } from "lucide-react-native";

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

const VouchersScreen = () => {
  const color = useColorPalette();
  const { requestReviewModalClose, requestReviewModalOpen } =
    useRequestReview();
  const { setActiveTab } = useTabsStore();
  const { orderAgain, orderAgainData, orderAgainRes } = useOrder();
  const contentRef = useRef<View>(null);
  const [isSharing, setIsSharing] = useState(false);

  const handleShare = async () => {
    if (!contentRef.current || !orderAgainRes) return;
    setIsSharing(true);
    try {
      const uri = await captureRef(contentRef, {
        format: "jpg",
        quality: 0.95,
      });
      await Sharing.shareAsync(uri, { mimeType: "image/jpeg" });
    } catch (_) {
      // silently reset — no crash, no toast
    } finally {
      setIsSharing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      const { signal } = controller;

      orderAgain(signal);
      requestReviewModalOpen();

      const logFirebase = async () => {
        //log to firebase
        await analytics().logScreenView({
          screen_class: "Success Order Screen",
          screen_name: "Success Order Screen",
        });
      };

      logFirebase();

      return () => {
        controller.abort();
        requestReviewModalClose();
      };
    }, [])
  );

  return (
    <View className="flex-1 bg-primary-300">
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => {
              const controller = new AbortController();
              const { signal } = controller;

              orderAgain(signal);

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
        <View ref={contentRef}>
          <View className="flex flex-row items-center justify-between">
            <View className="px-6 py-1 bg-primary-900 rounded-full self-start">
              <Text className="text-primary text-base font-alfredinoSemirounded">
                {orderAgainRes?.order?.order_type_code === "P"
                  ? "Pickup"
                  : "Delivery"}{" "}
                • {orderAgainRes?.order?.order_ref_id ?? "#000000"}
              </Text>
            </View>
          </View>

          <View className="flex flex-row items-start">
            <View className="flex-1">
              <Text className="text-white text-2xl font-alfredinoSemirounded">
                {orderAgainRes?.order?.loc_name || "Location Name"}
              </Text>
              <Text className="text-sm text-white font-jostRegular">
                {orderAgainRes?.order?.loc_address || "Location Address"}
              </Text>
            </View>
            <View className="flex-1">
              {orderAgainRes?.order?.order_type_code === "P" ? (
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
                You earned{" "}
                {(orderAgainRes?.order?.advcdo_earned_points || 0) / 100} points!
              </Text>
              <Text className="text-primary text-start text-xs font-jostRegular">
                {orderAgainRes?.order?.order_type_code === "P"
                  ? "Pickup"
                  : "Deliver"}{" "}
                your order by{" "}
                {moment(orderAgainRes?.order?.req_time).format("hh:mm a")}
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
                RM{" "}
                {parseFloat(orderAgainRes?.order?.total_amount || "0").toFixed(2)}
              </Text>
            </View>

            <View className="h-[1px] bg-primary my-2" />

            <View>
              {orderAgainData.map(orderAgainItem => {
                const totalAmount =
                  parseFloat(orderAgainItem?.net_amount || "0") +
                  parseFloat(orderAgainItem?.tax_amount || "0");

                return (
                  <View
                    key={orderAgainItem.id}
                    className="flex flex-row items-start rounded-xl py-2">
                    <View className="bg-white border border-primary p-1 rounded-full w-6 h-6 flex justify-center items-center">
                      <Text className="text-xs text-primary font-jostMedium">
                        {orderAgainItem?.quantity}
                      </Text>
                    </View>

                    <View className="ml-2 flex-1">
                      <View className="flex flex-row items-start">
                        <View className="flex-1">
                          <Text className="text-sm text-primary font-alfredinoSemirounded uppercase">
                            {orderAgainItem?.line_desc}
                          </Text>
                          {Boolean(orderAgainItem.modifiers) && (
                            <Text className="text-xs text-primary font-jostRegular">
                              {(orderAgainItem.modifiers || [])
                                .map(modifier => modifier?.modifier_title)
                                .join(", ")}
                            </Text>
                          )}
                        </View>

                        <Text className="text-sm text-primary font-jostMedium">
                          RM {(totalAmount || 0).toFixed(2)}
                        </Text>
                      </View>

                      {Boolean(orderAgainItem?.item_discount_code) &&
                        Boolean(Number(orderAgainItem?.item_discount || "0")) && (
                          <View className="flex flex-row items-center">
                            <View className="flex-1">
                              <Text className="text-xs text-primary font-jostRegular">
                                {orderAgainItem?.item_discount_code || "-"}
                              </Text>
                            </View>

                            <Text className="text-xs text-primary font-jostMedium">
                              -RM{" "}
                              {Number(
                                orderAgainItem?.item_discount || "0"
                              ).toFixed(2)}
                            </Text>
                          </View>
                        )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>

      {orderAgainRes && (
        <TouchableOpacity
          onPress={handleShare}
          disabled={isSharing}
          style={styles.fab}
          activeOpacity={0.8}
          accessibilityLabel="Share receipt"
          accessibilityRole="button">
          {isSharing ? (
            <ActivityIndicator color="white" size="small" />
          ) : (
            <Share2 size={18} color="white" />
          )}
        </TouchableOpacity>
      )}

      <CustomButton
        title="Back to home"
        textStyles="font-alfredinoSemirounded uppercase"
        handlePress={() => {
          router.replace("/home");
          setActiveTab("home");
        }}
        containerStyles="absolute bottom-6 left-[30px] right-[30px]"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: "absolute",
    top:
      Platform.OS === "ios"
        ? 56
        : (StatusBar.currentHeight ?? 0) + 16,
    right: 30,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.50)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
});

export default VouchersScreen;
