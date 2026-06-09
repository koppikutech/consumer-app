import {
  Image,
  LayoutRectangle,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FlashList } from "@shopify/flash-list";
import useSize from "@/hooks/useSize";
import GreetingsDeliveryPickup from "@/components/GreetingsDeliveryPickup";
import { StatusBar } from "expo-status-bar";
import { router, useFocusEffect } from "expo-router";
import ImageFallback from "@/components/ImageFallback";
import { LinearGradient } from "expo-linear-gradient";
import useRewardPoints from "@/hooks/useRewardPoints";
import useCarousel from "@/hooks/useCarousel";
import { getGreetings } from "@/utils";
import { useAuthStore } from "@/store/auth.store";
import useLoading from "@/context/LoadingContext";
import useColorPalette from "@/hooks/useColorPalette";
import useAuth from "@/context/AuthContext";
import useOrder from "@/hooks/useOrder";
import { useTabsStore } from "@/store/tabs.store";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import moment from "moment";

import useCartStore from "@/store/cart.store";
import useCart from "@/hooks/useCart";
import { useOutletStore } from "@/store/outlet.store";
import { REWARDS } from "@/lib/endpoints";
import useRequest from "@/hooks/useRequest";
import { usePaymentStore } from "@/store/payment.store";
import analytics from "@/services/firebase-analytics";
import { useFeatureStore } from "@/store/feature.store";

const CONTAINER_PADDING = 30;
const MARGIN = 16;

const HomeScreen = () => {
  const { loadingOn, loadingOff } = useLoading();
  const request = useRequest();
  const color = useColorPalette();
  const size = useSize();
  const { getCustomerLocation, updateCustomerLocation } = useAuth();
  const { isLoading } = useLoading();
  const { customerInfo, isAuthenticated, customerId } = useAuthStore();
  const { getBanners, banners } = useCarousel();
  const carouselRef = useRef<FlashList<any>>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const { orderAgain, orderAgainData, orderAgainRes, reOrderAgain } =
    useOrder();
  const { setLoading: setPaymentLoading } = usePaymentStore();
  const { itemDiscount } = useFeatureStore();

  const { rewardPoints, getRewardPoints } = useRewardPoints();
  const { setActiveTab } = useTabsStore();
  const { get } = useCart();
  const { cart } = useCartStore();
  const { setOutlet } = useOutletStore();

  const [bannerLayout, setBannerLayout] = useState<LayoutRectangle | null>(
    null,
  );

  const resetAutoScroll = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      setCurrentIndex(prevIndex => {
        const nextIndex = prevIndex + 1 >= banners.length ? 0 : prevIndex + 1;
        carouselRef.current?.scrollToOffset({
          offset:
            nextIndex * ((bannerLayout?.width || 0) + CONTAINER_PADDING / 2),
          animated: true,
        });
        return nextIndex;
      });
    }, 7000);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const index = Math.round(contentOffsetX / (bannerLayout?.width || 0));
    setCurrentIndex(index);
    resetAutoScroll();
  };

  const scrollToBanner = (index: number) => {
    const offset = index * ((bannerLayout?.width || 0) + CONTAINER_PADDING / 2);
    carouselRef.current?.scrollToOffset({ offset, animated: true });

    setCurrentIndex(index);
    resetAutoScroll();
  };

  const checkWelcomeVoucher = async (signal?: AbortSignal) => {
    if (!customerId) return;
    const response = await request.post(
      REWARDS.checkWelcomeVoucher(customerId),
      {},
      { signal },
    );

    if (response.isCancel) return;
    if (!response.success) return;
  };

  useEffect(() => {
    if ((banners || [])?.length > 1 && bannerLayout?.width) {
      resetAutoScroll();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [banners, bannerLayout]);

  useEffect(() => {
    if (cart?.cart?.length === 0)
      return () => {
        setOutlet(null);
      };
  }, [cart]);

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      const { signal } = controller;
      setPaymentLoading(false);

      const fetch = async () => {
        try {
          const promises = [];

          promises.push(getBanners(signal));
          promises.push(getCustomerLocation());

          if (isAuthenticated) {
            promises.push(get());
            promises.push(orderAgain(signal));
            promises.push(getRewardPoints(signal));
            promises.push(updateCustomerLocation());
            promises.push(checkWelcomeVoucher());
          }

          await Promise.all(promises);

          //log to firebase
          await analytics().logScreenView({
            screen_class: "Home Screen",
            screen_name: "Home Screen",
          });
        } catch (error) {
          if (error?.name !== "AbortError") {
            console.error("Error in useFocusEffect fetch:", error);
          }
        }
      };

      fetch();
      setPaymentLoading(false);

      return () => {
        controller.abort();
      };
    }, []),
  );

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      <LinearGradient
        colors={["#A3B78F", "#fff"]}
        className="absolute -top-4 w-full pt-10"
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}>
        <View className="flex flex-row justify-between items-center">
          <Image
            source={require("@/assets/images/banner-bg-1.png")}
            className="h-40 w-40 -ml-10"
            resizeMode="contain"
          />
          <Image
            source={require("@/assets/images/banner-bg-2.png")}
            className="h-40 w-40 -mr-10"
            resizeMode="contain"
          />
        </View>
      </LinearGradient>

      <ScrollView
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: size.xs * (orderAgainData.length > 0 ? 24 : 12),
        }}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              const controller = new AbortController();
              const { signal } = controller;

              const fetch = async () => {
                try {
                  const promises = [];

                  // Can run these in parallel
                  promises.push(getBanners(signal));
                  promises.push(getCustomerLocation());

                  if (isAuthenticated) {
                    promises.push(get());
                    promises.push(orderAgain(signal));
                    promises.push(getRewardPoints(signal));
                    promises.push(updateCustomerLocation());
                    promises.push(checkWelcomeVoucher());
                  }

                  await Promise.all(promises);
                } catch (error) {
                  if (error.name !== "AbortError") {
                    console.error("Error in useFocusEffect fetch:", error);
                  }
                }
              };

              fetch();

              return () => {
                controller.abort();
              };
            }}
            tintColor={color.primary.DEFAULT}
          />
        }>
        <View className="mb-4 mx-container mt-container">
          <Text
            className="text-2xl font-alfredinoSemirounded text-start text-primary uppercase mb-4"
            style={{
              marginTop: size.xs * 5,
            }}
            numberOfLines={1}
            ellipsizeMode="tail">
            {getGreetings(customerInfo?.first_name)}
          </Text>

          <View className="flex flex-row items-center">
            <Pressable
              onPress={() => {
                if (!isAuthenticated) {
                  router.replace("/login");
                  return;
                }

                router.navigate("/(rewards)");
                setActiveTab("rewards");
              }}
              className="rounded-xl bg-primary p-2 pr-4 flex flex-row items-center flex-1">
              <Image
                source={require("@/assets/images/icons/koppiku-points-2.png")}
                className="h-12 w-10 rounded-full"
                resizeMode="contain"
              />
              <View className="flex flex-col justify-center ml-1">
                <Text className="text-white text-xs font-jostRegular">
                  Koppiku Points
                </Text>
                <Text className="text-white text-xl font-alfredinoSemirounded uppercase">
                  {rewardPoints > 1
                    ? `${rewardPoints / 100} pts`
                    : `${rewardPoints / 100} pt`}
                </Text>
              </View>
            </Pressable>
          </View>
        </View>

        {(banners || [])?.length > 0 && (
          <View className="mb-4">
            <FlashList
              ref={carouselRef}
              horizontal
              estimatedItemSize={200}
              showsHorizontalScrollIndicator={false}
              keyExtractor={item => item?.id}
              overScrollMode="never"
              data={banners || []}
              snapToInterval={
                bannerLayout?.width
                  ? bannerLayout.width + CONTAINER_PADDING / 2
                  : undefined
              }
              snapToAlignment="start"
              decelerationRate="fast"
              pagingEnabled
              contentContainerStyle={{
                paddingHorizontal: CONTAINER_PADDING,
              }}
              onScroll={handleScroll} // Track scroll position
              scrollEventThrottle={16} // Improve performance
              renderItem={({ item, index }) => (
                <Pressable
                  onPress={() => {
                    if (!isAuthenticated) {
                      router.replace("/login");
                      return;
                    }

                    router.navigate({
                      pathname: "/(carousel)",
                      params: { id: item?.id },
                    });
                  }}
                  className="rounded-xl"
                  style={{
                    marginRight:
                      index === banners.length - 1 ? 0 : CONTAINER_PADDING / 2,
                  }}>
                  <View
                    style={{
                      width: bannerLayout?.width,
                      height: Platform.OS === "ios" ? 380 : 480,
                    }}>
                    <ImageFallback
                      source={{ uri: item?.banner_image }}
                      viewStyle={{
                        width: "100%",
                        height: "100%",
                        borderRadius: 20,
                      }}
                      imageStyle={{
                        width: "100%",
                        height: "100%",
                      }}
                      resizeMode="cover"
                    />
                  </View>
                </Pressable>
              )}
            />

            {(banners || []).length > 1 && (
              <View className="flex-row justify-center mt-3">
                {banners.map((_: any, index: number) => (
                  <Pressable key={index} onPress={() => scrollToBanner(index)}>
                    <View
                      key={index}
                      className={`h-2 w-2 mx-1 rounded-full ${
                        currentIndex === index ? "bg-primary" : "bg-gray-300"
                      }`}
                    />
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}

        <GreetingsDeliveryPickup getLayout={setBannerLayout} />
        {/* <PointsTier /> */}

        {Boolean(orderAgainData?.length) && (
          <>
            <View className="flex flex-row items-center justify-between px-container">
              <Text className="text-2xl text-primary font-alfredinoSemirounded uppercase mb-2">
                Your Order
              </Text>
              <Pressable
                onPress={() => router.navigate("/(profile)/order-history")}>
                <Text className="text-base text-primary font-jostBold mb-2">
                  View past order
                </Text>
              </Pressable>
            </View>
            <View
              className="border border-primary-200 mx-container rounded-xl bg-white"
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
              <View className="flex flex-row items-start justify-between mx-4 mt-4 h-40">
                <View>
                  <Text className="text-xl text-primary font-alfredinoSemirounded uppercase">
                    {orderAgainRes?.order?.loc_name}
                  </Text>
                  <Text className="text-sm text-primary font-alfredinoSemirounded uppercase">
                    {orderAgainRes?.order?.order_type_code === "P"
                      ? "Pickup"
                      : "Delivery"}{" "}
                    • {orderAgainRes?.order?.order_ref_id ?? "#000000"}
                  </Text>
                  <Text className="text-primary text-start text-xs font-jostRegular">
                    {orderAgainRes?.order?.order_type_code === "P"
                      ? "Pickup"
                      : "Deliver"}{" "}
                    your order by{" "}
                    {moment(orderAgainRes?.order?.req_time).format("hh:mm a")}
                  </Text>
                </View>

                <Pressable
                  onPress={() => {
                    if (!isAuthenticated) {
                      router.replace("/login");
                      return;
                    }

                    const controller = new AbortController();
                    const { signal } = controller;

                    reOrderAgain(
                      orderAgainRes?.order?.id,
                      signal,
                      itemDiscount ? "/(checkout-new)" : "/(checkout)",
                    );

                    return () => {
                      controller.abort();
                    };
                  }}
                  className="bg-primary rounded-full px-2 py-1">
                  <Text className="text-sm text-white font-alfredinoSemirounded uppercase">
                    Reorder
                  </Text>
                </Pressable>
              </View>

              <View className="absolute top-12 -mx-container">
                <FlashList
                  horizontal
                  data={orderAgainData || []}
                  estimatedItemSize={200}
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={item => item.id.toString()}
                  contentContainerStyle={{
                    paddingTop: 16,
                  }}
                  overScrollMode="never"
                  renderItem={({ item }) => (
                    <View
                      className={`bg-white border border-primary-200 p-4 rounded-xl my-6 
                          ${
                            orderAgainData?.length !==
                            orderAgainData?.indexOf(item) + 1
                              ? "mr-4"
                              : ""
                          } ${
                            orderAgainData?.length ===
                            orderAgainData?.indexOf(item) + 1
                              ? "mr-container"
                              : "mr-4"
                          } ${
                            orderAgainData?.indexOf(item) === 0
                              ? "ml-container"
                              : "ml-0"
                          }`}
                      style={{
                        width:
                          (bannerLayout?.width || 0) / 2.5 -
                          CONTAINER_PADDING / 4,
                        shadowColor: "#000",
                        shadowOffset: {
                          width: 0,
                          height: 1,
                        },
                        shadowOpacity: 0.22,
                        shadowRadius: 2.22,
                        elevation: 3,
                      }}>
                      {Boolean(item.image_url) ? (
                        <ImageFallback
                          source={{
                            uri: item.image_url,
                            cache: "force-cache",
                          }}
                          imageStyle={{
                            width: 100,
                            height: 100,
                            alignSelf: "center",
                            marginTop: -25,
                            marginBottom: 16,
                          }}
                          viewStyle={{
                            width: 100,
                            height: 100 - 16,
                            alignSelf: "center",
                            borderRadius: 16,
                          }}
                          resizeMode="contain"
                        />
                      ) : (
                        <View
                          style={{
                            justifyContent: "center",
                            alignItems: "center",
                            marginBottom: 16,
                            height: 75,
                            backgroundColor: "rgba(0,0,0,0.25)",
                            borderRadius: 8,
                          }}>
                          <MaterialCommunityIcons
                            name="image-off"
                            size={24}
                            color="#FFFFFF"
                          />
                        </View>
                      )}
                      <Text
                        className="text-xs text-primary font-jostMedium text-center"
                        numberOfLines={2}
                        ellipsizeMode="tail"
                        style={{
                          lineHeight: 16, // Adjust based on your font size
                          height: 32, // 2 lines * lineHeight
                        }}>
                        {item?.line_desc || ""}
                      </Text>
                      <View className="absolute z-10 -top-2 -right-2 bg-primary p-1 rounded-full w-6 h-6 flex justify-center items-center">
                        <Text className="text-xs text-white font-jostMedium">
                          {item?.quantity || 1}
                        </Text>
                      </View>
                    </View>
                  )}
                />
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
};

export default HomeScreen;
