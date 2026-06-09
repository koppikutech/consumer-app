import { View, Text, Pressable, ScrollView, FlatList } from "react-native";
import React, { useEffect, useState } from "react";
import { Image } from "react-native";
import { router, useGlobalSearchParams } from "expo-router";
import Icon from "@/components/Icon";
import useColorPalette from "@/hooks/useColorPalette";
import useTabBar from "@/context/TabBarContext";
import useGlobalRequest from "@/context/RequestContext";
import { REWARDS } from "@/lib/endpoints";
import { useAuthStore } from "@/store/auth.store";
import useCartStore from "@/store/cart.store";
import useProduct from "@/components/AppProduct/hooks/useProduct";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import RewardRedeemResponseType, {
  ProductDetails,
} from "@/types/Model/Reward/RewardRedeemResponseType";
import analytics from "@/services/firebase-analytics";

const ProductWithRewardsScreen = () => {
  const { ItemCode, rewardId } = useGlobalSearchParams();
  const color = useColorPalette();
  const { customerId } = useAuthStore();
  const { setActiveTabUI } = useTabBar();
  const request = useGlobalRequest();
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

  const [productDetails, setProductDetails] = useState<ProductDetails | null>(
    null
  );

  const { onPressModifierGrps, onChangeQuantity } = useProduct();

  const redeemReward = async (signal: AbortSignal) => {
    if (!Boolean(rewardId) || !Boolean(ItemCode) || !Boolean(customerId))
      return;

    //log to firebase
    await analytics().logScreenView({
      screen_class: "Item with Reward Screen",
      screen_name: "Item with Reward Screen",
    });

    const response = await request.post<RewardRedeemResponseType>(
      REWARDS.redeem,
      {
        redeem_id: rewardId,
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

    setProductDetails(response.data?.product_details);
  };

  useEffect(() => {
    if (!rewardId) return;
    const controller = new AbortController();
    redeemReward(controller.signal);
    return () => controller.abort();
  }, [rewardId]);

  useEffect(() => {
    if (!productDetails) return;
    if (!customerId) return alert("Customer ID not found!");
    setUserId(customerId);
    setItemCode(productDetails.code);
    setItemTitle(productDetails.name);
    setBasePrice(Number(productDetails.price));
    setQuantityPayload(1);

    const requiredModifierGroups = productDetails.modifier_groups
      ?.filter(group => group?.min_selection > 0)
      .map(group => group.code);

    setModifierGroupThatIsRequired(requiredModifierGroups);

    //find all the groups that is required, and select their first option by default
    const requiredGroups = productDetails.modifier_groups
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
  }, [productDetails, customerId]);

  return (
    <View className="flex-1 bg-secondary-100 relative">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
        }}
        overScrollMode="never"
        nestedScrollEnabled
        showsVerticalScrollIndicator={false}>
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
            {productDetails?.name}
          </Text>
          <Text className="text-xl text-primary text-center uppercase font-alfredinoSemirounded z-10 w-3/4">
            RM {productDetails?.price}
          </Text>
          <Text className="text-sm text-primary text-center font-jostRegular z-10">
            {productDetails?.description}
          </Text>
          {Boolean(productDetails?.thumbnail) ? (
            <Image
              source={{
                uri: productDetails?.thumbnail,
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

        <View className="mb-28">
          {productDetails?.modifier_groups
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

export default ProductWithRewardsScreen;
