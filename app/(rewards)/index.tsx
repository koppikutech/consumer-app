import { ActivityIndicator } from "react-native";
import { Image, Platform, Pressable, Text, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { LinearGradient } from "expo-linear-gradient";
import { useCallback, useMemo, useRef, useState } from "react";
import useColorPalette from "@/hooks/useColorPalette";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import useSize from "@/hooks/useSize";
import { router, useFocusEffect } from "expo-router";
import useLoading from "@/context/LoadingContext";
import useRewardPoints from "@/hooks/useRewardPoints";
import Reward from "@/types/Model/Reward/RewardType";
import useRewards from "@/hooks/useRewards";
import ImageFallback from "@/components/ImageFallback";
import useVoucher from "@/hooks/useVoucher";
import moment from "moment";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import analytics from "@/services/firebase-analytics";
import { cleanText } from "@/utils";

const RewardsScreen = () => {
  const { bottom } = useSafeAreaInsets();
  const color = useColorPalette();
  const size = useSize();
  const { isLoading } = useLoading();
  const { rewardPoints, getRewardPoints, expiredDate } = useRewardPoints();
  const { getAllRewards } = useRewards();
  const { vouchers, getVouchers, activateVoucher } = useVoucher();

  const [rewards, setRewards] = useState<Reward[]>([]);
  const [activeTab, setActiveTab] = useState<"my-rewards" | "vouchers">(
    "my-rewards",
  );
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8;
  const listRef = useRef<any>(null);

  const paginatedRewards = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return rewards.slice(start, start + ITEMS_PER_PAGE);
  }, [rewards, currentPage]);

  const totalPages = Math.ceil(rewards.length / ITEMS_PER_PAGE);

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();

      const fetchData = async () => {
        const response = await getAllRewards(controller.signal);
        if (response?.success && response.data?.data?.[0]?.redeem) {
          setRewards(response.data.data[0].redeem);
          // setRewards(Array(50).fill(response.data.data[0].redeem).flat());
          setCurrentPage(1);
        }
        await getRewardPoints(controller.signal);
        await getVouchers(controller.signal);

        await analytics().logScreenView({
          screen_class: "Reward & Voucher Screen",
          screen_name: "Reward & Voucher Screen",
        });
      };

      fetchData();

      return () => {
        controller.abort();
      };
    }, []),
  );

  return (
    <SafeAreaView
      className="flex-1 bg-primary-800"
      style={{
        marginBottom: -bottom,
      }}>
      <StatusBar style="auto" />
      <LinearGradient
        colors={["#D5E0C9", "#fff"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        className={`${Platform.OS === "ios" ? "rounded-b-3xl" : ""}`}>
        <View className="absolute right-0 top-3 z-10">
          <Image
            source={require("@/assets/images/banner-bg-2.png")}
            className="h-40 w-40 -mr-10"
            resizeMode="contain"
          />
        </View>
        <Text className="text-2xl text-primary font-alfredinoSemirounded uppercase text-center">
          REDEEM REWARDS
        </Text>
        <View className="flex flex-row justify-center items-center py-4">
          <Image
            source={require("@/assets/images/icons/koppiku-points-3.png")}
            className="h-28 w-28 mr-8"
            resizeMode="contain"
          />
          <View>
            <Text className="text-3xl text-primary font-alfredinoSemirounded uppercase">
              {rewardPoints > 1
                ? `${rewardPoints / 100} pts`
                : `${rewardPoints / 100} pt`}{" "}
            </Text>
            <Text className="text-base text-primary font-jostMedium">
              Koppiku Points
            </Text>
            {Boolean(expiredDate) && (
              <Text className="text-xs text-primary font-jostRegular">
                Expires on {moment(expiredDate).format("MMM DD, YYYY")}
              </Text>
            )}
          </View>
        </View>

        <View className="flex flex-row justify-center items-center">
          <Pressable
            onPress={() => setActiveTab("my-rewards")}
            className={`${
              activeTab === "my-rewards" ? "border-b-4" : ""
            } border-primary flex-1`}>
            <Text className="text-primary font-alfredinoSemirounded uppercase text-lg text-center">
              My Rewards
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setActiveTab("vouchers")}
            className={`${
              activeTab === "vouchers" ? "border-b-4" : ""
            } border-primary flex-1`}>
            <Text className="text-primary font-alfredinoSemirounded uppercase text-lg text-center">
              Vouchers
            </Text>
          </Pressable>
        </View>
      </LinearGradient>

      {activeTab === "my-rewards" && (
        <FlashList
          ref={listRef}
          data={paginatedRewards}
          estimatedItemSize={200}
          numColumns={2}
          className="px-container pt-4"
          contentContainerStyle={{
            paddingTop: 16,
            paddingHorizontal: 30,
            paddingBottom: size.xs * 14,
          }}
          overScrollMode="never"
          showsVerticalScrollIndicator={false}
          renderItem={({ item: reward, index }) => (
            <Pressable
              onPress={() => {
                if (!reward?.id) return;

                router.navigate({
                  pathname: "/(rewards)/[item]",
                  params: {
                    item: reward?.id,
                  },
                });
              }}
              className={`${
                !reward?.id || reward?.item_is_used === 1 ? "opacity-50" : ""
              } bg-white rounded-xl p-4`}
              disabled={!reward?.id}
              style={{
                flex: 1,
                marginLeft: index % 2 !== 0 ? 8 : 0,
                marginRight: index % 2 === 0 ? 8 : 0,
                shadowColor: "#000",
                shadowOffset: {
                  width: 0,
                  height: 1,
                },
                shadowOpacity: 0.22,
                shadowRadius: 2.22,
                elevation: 3,
                // width: "48%",
                marginBottom: 16,
              }}>
              {Boolean(reward?.image_url) ? (
                <ImageFallback
                  source={{
                    uri: reward?.image_url,
                    cache: "force-cache",
                  }}
                  imageStyle={{
                    width: "100%",
                    height: 120,
                    alignSelf: "center",
                    marginBottom: 0,
                    marginTop: -16,
                    flex: 1,
                  }}
                  viewStyle={{
                    width: "100%",
                    height: 120 - 16,
                    alignSelf: "center",
                    borderRadius: 16,
                    marginBottom: 0,
                  }}
                  resizeMode="contain"
                />
              ) : (
                <View
                  style={{
                    justifyContent: "center",
                    alignItems: "center",
                    width: "100%",
                    height: 100,
                    borderRadius: 16,
                    marginBottom: 0,
                    backgroundColor: "rgba(0,0,0,0.25)",
                  }}>
                  <MaterialCommunityIcons
                    name="image-off"
                    size={24}
                    color="#FFFFFF"
                  />
                </View>
              )}
              <View className="mt-2">
                <Text
                  className="text-base text-primary font-jostBold"
                  numberOfLines={1}
                  ellipsizeMode="tail">
                  {reward?.description}
                </Text>
                <Text className="text-base text-primary font-alfredinoSemirounded">
                  {Number(reward?.redeemPoint) === 1
                    ? "1 pt"
                    : `${(reward?.redeemPoint || 0) / 100} pts`}
                </Text>
              </View>
            </Pressable>
          )}
          ListFooterComponent={
            totalPages > 1 ? (
              <View className="flex flex-row justify-center items-center py-4 pb-8">
                <Pressable
                  onPress={() => {
                    listRef.current?.scrollToOffset({
                      offset: 0,
                      animated: true,
                    });
                    setCurrentPage(p => Math.max(1, p - 1));
                  }}
                  disabled={currentPage === 1}
                  className={`px-4 py-2 rounded-lg ${currentPage === 1 ? "bg-gray-300" : "bg-primary"}`}>
                  <Text
                    className={`text-white font-jostMedium ${currentPage === 1 ? "text-gray-500" : ""}`}>
                    Prev
                  </Text>
                </Pressable>
                <Text
                  className="mx-4 text-primary font-jostMedium"
                  style={{
                    flex: 1,
                    textAlign: "center",
                  }}>
                  {currentPage} / {totalPages}
                </Text>
                <Pressable
                  onPress={() => {
                    listRef.current?.scrollToOffset({
                      offset: 0,
                      animated: true,
                    });
                    setCurrentPage(p => Math.min(totalPages, p + 1));
                  }}
                  disabled={currentPage === totalPages}
                  className={`px-4 py-2 rounded-lg ${currentPage === totalPages ? "bg-gray-300" : "bg-primary"}`}>
                  <Text
                    className={`text-white font-jostMedium ${currentPage === totalPages ? "text-gray-500" : ""}`}>
                    Next
                  </Text>
                </Pressable>
              </View>
            ) : null
          }
          ListHeaderComponent={
            <View className="flex flex-col">
              <View className="flex flex-row justify-between items-center mb-2">
                <Text className="text-2xl text-primary font-alfredinoSemirounded uppercase">
                  Rewards
                </Text>
              </View>
            </View>
          }
          ListEmptyComponent={
            !Boolean(rewards.length > 0) ? (
              <View className="flex flex-1 justify-center items-center">
                <Text className="text-2xl text-primary font-alfredinoSemirounded uppercase">
                  No rewards found
                </Text>
              </View>
            ) : null
          }
        />
      )}

      {activeTab === "vouchers" && (
        <FlashList
          data={vouchers || []}
          estimatedItemSize={150}
          className="px-container pt-4"
          contentContainerStyle={{
            paddingTop: 16,
            paddingHorizontal: 30,
            paddingBottom: size.xs * 12,
          }}
          overScrollMode="never"
          showsVerticalScrollIndicator={false}
          renderItem={({ item: voucher }) => (
            <View
              className="p-4 rounded-xl bg-white mb-4"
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
              <View className="w-full flex-1">
                <View className="flex-1">
                  <Text
                    className="text-base text-primary font-jostMedium"
                    numberOfLines={2}
                    ellipsizeMode="tail">
                    {voucher?.name || ""}
                  </Text>
                  {voucher?.vouchers > 1 && (
                    <Text
                      className="text-xs text-primary font-jostRegular"
                      numberOfLines={4}
                      ellipsizeMode="tail">
                      {voucher?.vouchers || ""} vouchers available
                    </Text>
                  )}
                  <Text
                    className="text-xs text-primary font-jostRegular"
                    numberOfLines={4}
                    ellipsizeMode="tail">
                    {cleanText(voucher?.description) || ""}
                  </Text>
                </View>
              </View>
            </View>
          )}
          ListHeaderComponent={
            <View className="flex flex-col">
              <View className="flex flex-row justify-between items-center mb-2">
                <Text className="text-2xl text-primary font-alfredinoSemirounded uppercase">
                  Vouchers
                </Text>
              </View>
            </View>
          }
          ListEmptyComponent={
            (vouchers || [])?.length === 0 ? (
              <View className="flex flex-1 justify-center items-center">
                <Text className="text-2xl text-primary font-alfredinoSemirounded uppercase">
                  No vouchers found
                </Text>
              </View>
            ) : null
          }
        />
      )}
    </SafeAreaView>
  );
};

export default RewardsScreen;
