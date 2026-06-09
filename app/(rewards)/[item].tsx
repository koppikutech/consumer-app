import Icon from "@/components/Icon";
import ImageFallback from "@/components/ImageFallback";
import useLoading from "@/context/LoadingContext";
import useGlobalRequest from "@/context/RequestContext";
import useColorPalette from "@/hooks/useColorPalette";
import useSize from "@/hooks/useSize";
import { REWARDS } from "@/lib/endpoints";
import { useAuthStore } from "@/store/auth.store";
import { useTabsStore } from "@/store/tabs.store";
import { useTabsUIStore } from "@/store/tabui.store";
import RewardRedeemResponseType from "@/types/Model/Reward/RewardRedeemResponseType";
import Reward from "@/types/Model/Reward/RewardType";
import { router, useFocusEffect, useGlobalSearchParams } from "expo-router";
import moment from "moment";
import { useCallback, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  RefreshControl,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

const RewardItemScreen = () => {
  const { item } = useGlobalSearchParams();
  const color = useColorPalette();
  const { bottom } = useSafeAreaInsets();
  const size = useSize();
  const { setActiveTabUI } = useTabsUIStore();
  const { setActiveTab } = useTabsStore();
  const { isLoading } = useLoading();
  const request = useGlobalRequest();
  const { customerId } = useAuthStore();
  const [reward, setReward] = useState<Reward | null>(null);

  const getReward = async (signal: AbortSignal) => {
    if (!Boolean(item) || !customerId) return;

    const response = await request.get(
      REWARDS.getOneItem(customerId, item as string),
      {
        signal,
      }
    );

    if (response.isCancel) return;
    if (!response.success) {
      //if 404, show error
      if (response.data?.status === 404) {
        router.back();
        setActiveTab("rewards");
        setActiveTabUI("tabbar");
        return alert(response.errorMessage);
      }

      router.back();
      return alert(response.errorMessage);
    }

    setReward(response.data?.data || []);
  };

  const redeemReward = async (signal: AbortSignal) => {
    if (!Boolean(item) || !Boolean(customerId)) return;
    const response = await request.post<RewardRedeemResponseType>(
      REWARDS.redeem,
      {
        redeem_id: item,
        customer_id: customerId,
      },
      {
        signal,
      }
    );

    if (response.isCancel) return;
    if (!response.success) {
      return alert(response.errorMessage);
    }

    router.navigate({
      pathname: "/(product-with-rewards)",
      params: {
        ItemCode: response.data?.product_details.code,
        rewardId: item,
      },
    });
  };

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      getReward(controller.signal);

      return () => {
        controller.abort();
      };
    }, [])
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: bottom,
        }}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              const controller = new AbortController();
              getReward(controller.signal);

              return () => {
                controller.abort();
              };
            }}
            colors={[color.primary.DEFAULT]}
            tintColor={color.primary.DEFAULT}
          />
        }>
        <Pressable
          className="flex flex-row items-center rounded-full p-2 absolute z-10 left-[30px] top-[12px] bg-white"
          onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={20} color={color.primary.DEFAULT} />
        </Pressable>
        {/* <Image
        source={require("@/assets/images/reward-placeholder.png")}
        className="h-1/2 w-full"
      /> */}
        {/* <View className="bg-white h-1/2"> */}
        <ImageFallback
          source={{
            uri: reward?.image_url,
            cache: "force-cache",
          }}
          imageStyle={{
            width: "100%",
            height: "100%",
            alignSelf: "center",
            marginBottom: 0,
            borderRadius: 0,
            backgroundColor: "#FFF",
          }}
          viewStyle={{
            width: "100%",
            height: 400,
            alignSelf: "center",
            borderRadius: 0,
            marginBottom: 0,
          }}
          resizeMode="contain"
        />
        {/* </View> */}

        <View className="p-container pb-0 flex-1">
          <Text
            className="text-primary text-2xl font-alfredinoSemirounded uppercase"
            numberOfLines={2}
            ellipsizeMode="tail">
            {reward?.description || ""}
          </Text>
          <Text className="text-primary text-base font-alfredinoSemirounded uppercase mb-4">
            {Number(reward?.redeemPoint) === 1
              ? "1 pt"
              : `${(reward?.redeemPoint || 0) / 100} pts`}
          </Text>
          {Boolean(reward?.campaign_description !== "No description") &&
            Boolean(reward?.campaign_description.trim()) && (
              <Text className="text-primary text-sm font-regular">
                {reward?.campaign_description}
              </Text>
            )}
          {Boolean(reward?.expired_date !== "-") &&
            Boolean(reward?.expired_date.trim()) && (
              <Text className="text-primary text-sm font-regular">
                {"\n"}
                Promo is vaid until{" "}
                {moment(reward?.expired_date).format("MMMM DD, YYYY")}. T&Cs
                apply.
              </Text>
            )}
          <Pressable
            onPress={() => {
              const controller = new AbortController();
              redeemReward(controller.signal);

              return () => {
                controller.abort();
              };
            }}
            className="bg-primary py-3 rounded-full mt-4">
            <Text className="text-white text-center text-base font-alfredinoSemirounded uppercase">
              Redeem
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default RewardItemScreen;
