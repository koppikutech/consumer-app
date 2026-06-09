import {
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import React, { useCallback, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import Icon from "@/components/Icon";
import useColorPalette from "@/hooks/useColorPalette";
import { useTabsUIStore } from "@/store/tabui.store";
import moment from "moment";
import { FontAwesome6 } from "@expo/vector-icons";
import useVoucher from "@/hooks/useVoucher";
import VoucherType from "@/types/Model/Voucher/VoucherType";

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

const VOUCHERS = [
  {
    title: "Free Shipping",
    count: 20,
    validity: moment().add(1, "month").format("MMM DD, YYYY"),
    description: null,
  },
  {
    title: "5% off at RM50",
    count: 1,
    validity: null,
    description: "Add RM 47.50 more to use this voucher",
  },
  {
    title: "20% off at RM200",
    count: 1,
    validity: null,
    description: "Add RM 47.50 more to use this voucher",
  },
] as const;

const VouchersScreen = () => {
  const color = useColorPalette();
  const { setActiveTabUI } = useTabsUIStore();

  const [vourcherCode, setVourcherCode] = useState("");
  const [selectedVoucher, setSelectedVoucher] = useState<VoucherType | null>(
    null
  );

  const { getVouchers, vouchers } = useVoucher();

  useFocusEffect(
    useCallback(() => {
      const abortController = new AbortController();
      getVouchers(abortController.signal);
      return () => abortController.abort();
    }, [])
  );

  return (
    <View className="flex-1 bg-white">
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => {}}
            tintColor={color.primary.DEFAULT}
          />
        }
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 25,
        }}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}>
        <View
          className="flex flex-row items-center justify-center px-container pt-8 pb-4 bg-primary-800"
          style={{
            shadowColor: "#000",
            shadowOffset: {
              width: 0,
              height: 1,
            },
            shadowOpacity: 0.22,
            shadowRadius: 2.22,
            elevation: 3,
            paddingTop:
              Platform.OS === "ios"
                ? 65
                : (StatusBar.currentHeight as number) + 34,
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
            Koppiku Vouchers
          </Text>
        </View>

        <View
          className="flex flex-col mt-6 mx-container bg-white rounded-xl p-4"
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
          <Text className="text-sm text-primary font-jostMedium mb-4">
            Enter Voucher Code
          </Text>
          <TextInput
            placeholder="Please enter your voucher code"
            className="border border-[#E4E4E4] rounded-xl px-3 py-2"
            value={vourcherCode}
            onChangeText={setVourcherCode}
          />
          <Pressable
            className={`mt-2 py-2 rounded-full flex flex-row items-center justify-center ${
              vourcherCode.length === 0 ? "bg-primary-200" : "bg-primary"
            }`}
            onPress={() => {}}
            disabled={vourcherCode.length === 0}>
            <Text className="text-white text-base font-alfredinoSemirounded uppercase">
              Apply
            </Text>
          </Pressable>
        </View>

        <Text className="text-primary text-xl font-alfredinoSemirounded uppercase mx-container mt-6">
          Available Vouchers
        </Text>

        {!Boolean(vouchers?.length) && (
          <View className="flex flex-row items-center justify-center mt-4 mx-container bg-white rounded-xl p-4">
            <Text className="text-primary text-base font-jostMedium">
              No vouchers available
            </Text>
          </View>
        )}

        {vouchers?.map((voucher, index) => (
          <Pressable
            key={voucher.campaignId}
            className="flex flex-row items-center mt-4 mx-container bg-white rounded-xl p-4"
            onPress={() => setSelectedVoucher(voucher)}
            style={{
              ...SHADOW,
            }}>
            <View className="flex flex-row items-center">
              <Image
                source={require("@/assets/images/icons/koppiku-vouchers.png")}
                className="w-10 h-10 mr-2"
                resizeMode="contain"
              />
              <View className="flex flex-col items-start flex-1">
                <Text className="text-xl text-primary font-alfredinoSemirounded uppercase">
                  {voucher.name}
                </Text>
                <Text className="text-xs text-primary font-jostRegular">
                  {voucher.description}
                </Text>
                {Boolean(voucher.expireDate) && (
                  <Text className="text-xs text-primary font-jostRegular">
                    {`Valid until ${voucher.expireDate}`}
                  </Text>
                )}
              </View>
              {voucher.count > 1 && (
                <View className="flex flex-row items-center">
                  <Pressable
                    onPress={() => {}}
                    className="flex items-center justify-center bg-white w-8 h-8 rounded-full mx-3 border border-primary">
                    <FontAwesome6
                      name="minus"
                      size={16}
                      color={color.primary.DEFAULT}
                    />
                  </Pressable>
                  <Text className="text-2xl text-center font-alfredinoSemirounded text-primary">
                    0
                  </Text>
                  <Pressable
                    onPress={() => {}}
                    className="flex items-center justify-center bg-white w-8 h-8 rounded-full mx-3  border border-primary">
                    <FontAwesome6 name="plus" size={16} />
                  </Pressable>
                </View>
              )}
            </View>
          </Pressable>
        ))}
      </ScrollView>

      <View
        className="flex flex-col items-center bg-white p-4 rounded-t-3xl"
        style={{
          shadowColor: "#000",
          shadowOffset: {
            width: 0,
            height: -1,
          },
          shadowOpacity: 0.22,
          shadowRadius: 2.22,
          elevation: 3,
        }}>
        <Text className="text-sm text-primary font-jostMedium">
          1 voucher selected
        </Text>
        <Pressable
          className={`mt-4 py-2 rounded-full flex flex-row items-center justify-center w-full ${
            vourcherCode.length === 0 ? "bg-primary-200" : "bg-primary"
          }`}
          onPress={() => {}}
          disabled={vourcherCode.length === 0}>
          <Text className="text-white text-base font-alfredinoSemirounded uppercase">
            Apply
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

export default VouchersScreen;
