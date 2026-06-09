import Icon from "@/components/Icon";
import useLoading from "@/context/LoadingContext";
import useColorPalette from "@/hooks/useColorPalette";
import usePromoCode from "@/hooks/usePromoCode";
import useVoucher from "@/hooks/useVoucher";
import useCartStore from "@/store/cart.store";
import { cleanText } from "@/utils";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { StatusBar } from "expo-status-bar";
import moment from "moment";
import { useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  RefreshControl,
  Image,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const VouchersScreen = () => {
  const color = useColorPalette();
  const { bottom } = useSafeAreaInsets();
  const { isLoading } = useLoading();
  const { cart } = useCartStore();
  const {
    vouchers,
    getVouchers,
    activateVoucher,
    appliedTransVouchers,
    onSelectPlatformVoucher,
    onPlatformVoucherProceed,
  } = useVoucher();

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      const fetchData = async () => {
        await getVouchers(controller.signal);
      };

      fetchData();

      return () => {
        controller.abort();
      };
    }, [])
  );

  return (
    <SafeAreaView
      className="flex-1 bg-primary-800"
      edges={["top", "bottom"]}
      style={{
        marginBottom: -bottom,
      }}>
      <StatusBar style="auto" />
      <View className="flex flex-row items-center justify-center px-container pt-4 pb-4 bg-primary-800">
        <Pressable
          className="flex flex-row items-center bg-primary-700 rounded-full p-2 absolute left-container top-3"
          onPress={() => {
            router.back();
          }}>
          <Icon name="ArrowLeft" size={20} color={color.primary.DEFAULT} />
        </Pressable>

        <View className="w-64  h-8 justify-center">
          <Text
            className="text-base text-primary font-jostMedium text-center"
            numberOfLines={1}
            ellipsizeMode="tail">
            Platform Vouchers
          </Text>
        </View>
      </View>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              const controller = new AbortController();
              const fetchData = async () => {
                await getVouchers(controller.signal);
              };
              fetchData();

              return () => {
                controller.abort();
              };
            }}
            tintColor={color.primary.DEFAULT}
            colors={[color.primary.DEFAULT]}
          />
        }
        contentContainerStyle={{
          flexGrow: 1,
        }}
        style={{
          backgroundColor: color.white.DEFAULT,
        }}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}>
        <View className="px-container py-4 flex-1">
          {vouchers.length > 0 ? (
            <View className="mb-4">
              <Text className="text-2xl text-primary font-alfredinoSemirounded uppercase mb-4">
                AVAILABLE VOUCHERS
              </Text>

              {vouchers.map(voucher => (
                <Pressable
                  onPress={() => {
                    if (cart?.has_discount) {
                      onSelectPlatformVoucher({
                        discount_code: voucher?.discount_code,
                        campaignId: voucher?.campaignId,
                        type: "remove",
                      });
                    } else {
                      onSelectPlatformVoucher({
                        discount_code: voucher?.discount_code,
                        campaignId: voucher?.campaignId,
                        type: "apply",
                      });
                    }
                  }}
                  key={voucher.campaignId + voucher.name}>
                  <View
                    className="bg-white border border-primary-200 rounded-xl p-4 mb-4"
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
                    <View className="flex flex-row items-center justify-between">
                      <View className="flex flex-row items-center gap-2 flex-1">
                        <Image
                          source={require("@/assets/images/icons/menus.png")}
                          className="w-12 h-12"
                          resizeMode="contain"
                        />

                        <View className="flex flex-col flex-1">
                          <Text
                            className="text-xl text-primary font-alfredinoSemirounded uppercase"
                            numberOfLines={1}
                            ellipsizeMode="tail">
                            {voucher?.name}
                          </Text>

                          {voucher?.description &&
                            voucher?.description !== "-" && (
                              <Text className="text-xs text-primary font-jostRegular">
                                {cleanText(voucher?.description)}
                              </Text>
                            )}

                          {voucher?.expireDate &&
                            voucher?.expireDate !== "Invalid date" && (
                              <Text className="text-xs text-primary font-jostRegular">
                                Valid until{" "}
                                {moment(voucher?.expireDate).format(
                                  "DD MMM YYYY"
                                )}
                              </Text>
                            )}
                        </View>
                      </View>
                      <View className="flex flex-row items-center justify-center">
                        {appliedTransVouchers === voucher?.discount_code ? (
                          <Ionicons
                            name="checkmark-circle"
                            size={24}
                            color={color.primary.DEFAULT}
                          />
                        ) : (
                          <Ionicons
                            name="checkmark-circle-outline"
                            size={24}
                            color={color.primary.DEFAULT}
                          />
                        )}
                      </View>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          ) : (
            <View className="flex-1 items-center justify-center">
              <Text className="text-primary text-xl font-alfredinoSemirounded uppercase">
                No available voucher/s
              </Text>
            </View>
          )}
        </View>

        {vouchers.length > 0 && (
          <View
            className="flex flex-col items-center justify-center bg-white rounded-t-3xl p-4"
            style={{
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 1,
              },
              shadowOpacity: 0.22,
              shadowRadius: 2.22,
              elevation: 3,
              paddingBottom: bottom,
            }}>
            <Pressable
              className="py-2 rounded-full flex flex-row items-center justify-center bg-primary w-full"
              onPress={onPlatformVoucherProceed}>
              <Text className="text-white text-base font-alfredinoSemirounded uppercase">
                PROCEED
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default VouchersScreen;
