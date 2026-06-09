import Icon from "@/components/Icon";
import useLoading from "@/context/LoadingContext";
import useColorPalette from "@/hooks/useColorPalette";
import useRewards from "@/hooks/useRewards";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import {
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";

const MoreRewardsScreen = () => {
  const color = useColorPalette();
  const { isLoading } = useLoading();
  const { rewards, getAllRewards } = useRewards();

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();

      getAllRewards(controller.signal);

      return () => {
        controller.abort();
      };
    }, [])
  );

  return (
    <View className="flex-1 bg-primary-800">
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              const controller = new AbortController();

              getAllRewards(controller.signal);

              return () => {
                controller.abort();
              };
            }}
            colors={[color.primary.DEFAULT]}
            tintColor={color.primary.DEFAULT}
          />
        }
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: 135,
        }}
        overScrollMode="never"
        showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={["#D5E0C9", "#FFFFFF"]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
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
            className="flex flex-row items-center p-2"
            onPress={() => {
              router.replace("/(rewards)");
            }}>
            <Icon name="ArrowLeft" size={20} color={color.primary.DEFAULT} />
          </Pressable>

          <Text className="text-base text-primary font-alfredinoSemirounded uppercase flex-1 text-center">
            BEST FOR YOU
          </Text>
        </LinearGradient>

        {(!Boolean(rewards) || !Boolean((rewards || [])?.length > 0)) && (
          <View className="flex-1 flex items-center justify-center">
            <Text className="text-base text-primary font-alfredinoSemirounded uppercase flex-1 text-center">
              No rewards found
            </Text>
          </View>
        )}

        {Boolean(rewards) && Boolean((rewards || [])?.length > 0) && (
          <View className="flex flex-row flex-wrap justify-between m-container">
            {(rewards || [])?.map((reward, index) => (
              <Pressable
                key={reward?.id}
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
                  shadowColor: "#000",
                  shadowOffset: {
                    width: 0,
                    height: 1,
                  },
                  shadowOpacity: 0.22,
                  shadowRadius: 2.22,
                  elevation: 3,
                  width: "48%",
                  marginBottom: 16,
                }}>
                <Image
                  source={require("@/assets/images/reward-placeholder.png")}
                  className="h-24 w-full self-center rounded-xl"
                  resizeMode="cover"
                />
                <View className="mt-2">
                  <Text
                    className="text-base text-primary font-jostBold"
                    numberOfLines={1}
                    ellipsizeMode="tail">
                    {reward?.description}
                  </Text>
                  {/* <Text className="text-xs text-primary font-jostRegular">
                      100 points
                    </Text> */}
                  <Text className="text-base text-primary font-alfredinoSemirounded">
                    {Number(reward?.redeemPoint) === 1
                      ? "1 pt"
                      : `${(reward?.redeemPoint || 0) / 100} pts`}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default MoreRewardsScreen;
