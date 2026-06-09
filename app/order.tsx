import {
  ActivityIndicator,
  FlatList,
  Image,
  LayoutRectangle,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import React, { useCallback, useEffect, useRef, useState } from "react";
import CustomButton from "@/components/CustomButton";
import { useOrderStore } from "@/store/order.store";
import Icon from "@/components/Icon";
import useColorPalette from "@/hooks/useColorPalette";
import useSize from "@/hooks/useSize";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import useTabBar from "@/context/TabBarContext";
import { useTabsStore } from "@/store/tabs.store";
import {
  Menu,
  NearLocationResponseType,
  Item,
} from "@/types/Response/NearestLocationResponseType";
import { FlashList, ViewToken } from "@shopify/flash-list";
import { useNearestLocationStore } from "@/store/nearest-location.store";
import { useAuthStore } from "@/store/auth.store";
import MenuItem from "@/components/AppOrder/MenuItem";
import useRequest from "@/hooks/useRequest";
import { useBoolean } from "@/hooks/useBoolean";
import { MENUS } from "@/lib/endpoints";
import { useOutletStore } from "@/store/outlet.store";
import useCart from "@/hooks/useCart";
import Animated from "react-native-reanimated";
import moment from "moment";
import { serviceHoursParsing } from "@/utils";
import { StatusBar } from "expo-status-bar";
import analytics from "@/services/firebase-analytics";

const OrderScreen = () => {
  const color = useColorPalette();
  const size = useSize();
  const { bottom } = useSafeAreaInsets();
  const { setActiveTabUI, activeTabUI } = useTabBar();
  const { setActiveTab } = useTabsStore();
  const [isLoading, loadingOn, loadingOff] = useBoolean();
  const [isCancelled, cancelOn, cancelOff] = useBoolean(false);
  const [isDropdownMenuShow, showDropdown, hideDropdown, toggleDropdown] =
    useBoolean(false);
  const request = useRequest(loadingOn, loadingOff);

  const { recievingMethod, setIsRecievingMethodModalShow, setRecievingMethod } =
    useOrderStore();
  const { customerId, isAuthenticated } = useAuthStore();
  const { setOutlet, outlet, isClosed, setIsClosed } = useOutletStore();
  const { get } = useCart();

  const menuScrollViewRef = useRef<FlashList<any>>(null);
  const categoryScrollViewRef = useRef<FlatList<any>>(null);
  const hasLoadedMenus = useRef(false);
  const viewabilityConfig = {
    viewAreaCoveragePercentThreshold: 50,
    waitForInteraction: true,
  };
  const [selectedCategory, setSelectedCategory] = useState<{
    title: string;
    icon: string;
    activeIcon: string;
  } | null>(null);
  const [categories, setCategories] = useState<
    | {
        title: string;
        icon: string;
        activeIcon: string;
      }[]
    | null
  >(null);
  const [menuViewLayout, setMenuViewLayout] = useState<LayoutRectangle | null>(
    null,
  );
  const [menus, setMenus] = useState<Menu[]>([]);
  const { setNearestLocation, nearestLocation } = useNearestLocationStore();

  const handlePressCategory = (category: string) => {
    if (!categories) return;

    const categoryIndex = categories?.findIndex(
      item => item.title === category,
    );

    // Function to scroll to the selected category
    const scrollToCategory = () => {
      if (menuScrollViewRef.current) {
        menuScrollViewRef.current.scrollToIndex({
          index: categoryIndex,
          animated: true,
          viewPosition: 0,
        });
      }
    };

    // Initial scroll
    scrollToCategory();

    // Multiple delayed scrolls to ensure proper alignment
    // This helps with FlashList's async rendering and ensures the view is properly aligned
    setTimeout(scrollToCategory, 100);
    setTimeout(scrollToCategory, 300);
    setTimeout(scrollToCategory, 500);
    setTimeout(() => {
      setSelectedCategory(categories[categoryIndex]);
      scrollToCategory();
    }, 800);
  };

  const onViewableItemsChanged = ({
    viewableItems,
  }: {
    viewableItems: ViewToken[];
  }) => {
    if (viewableItems.length > 0 && categories) {
      const firstCat = categories[0];
      const firstVisibleItem = viewableItems[0].item;
      const matchedCategory =
        categories.find(
          category => category.title === firstVisibleItem.title,
        ) || firstCat;

      setSelectedCategory(matchedCategory);

      const categoryIndex = categories.findIndex(
        cat => cat.title === matchedCategory.title,
      );
      if (categoryScrollViewRef.current) {
        categoryScrollViewRef.current.scrollToIndex({
          index: categoryIndex,
          animated: true,
          viewPosition: 0,
        });
      }
    }
  };

  const getMenus = async (signal: AbortSignal) => {
    if (!customerId) return alert("Something went wrong. Please try again.");
    let response;

    if (Boolean(outlet) && Boolean(outlet?.code)) {
      response = await request.get<NearLocationResponseType>(
        MENUS.getMenus(outlet?.code || "HQ") + `?customer_id=${customerId}`,
        {
          signal,
        },
      );
    } else {
      response = await request.post<NearLocationResponseType>(
        MENUS.getNearLocationMenus,
        {
          customer_id: customerId,
        },
        {
          signal,
        },
      );
    }

    if (response.isCancel) return cancelOn();

    if (!response.success) {
      return alert(response.errorMessage);
    }

    const categories = (response.data?.menu || []).map(menu => ({
      title: menu.title,
      icon: menu.icon,
      activeIcon: menu.default_icon,
    }));
    setCategories(categories);
    setSelectedCategory(categories[0]);
    setMenus(response.data?.menu);
    setNearestLocation(response.data);
    // if (!outlet) setOutlet(response.data?.outlet);
    setOutlet(response.data.outlet || response.data?.location);
    setIsClosed(response.data?.location?.service_hours?.Status === "Closed");
    hasLoadedMenus.current = true;
    cancelOff();
  };

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      const { signal } = controller;

      const fetch = async () => {
        if (!hasLoadedMenus.current) {
          await getMenus(signal);
        }
        await get(signal);

        //log to firebase
        await analytics().logScreenView({
          screen_class: "Menu Screen",
          screen_name: "Menu Screen",
        });
      };

      fetch();

      return () => {
        controller.abort();
      };
    }, []),
  );

  useEffect(() => {
    hasLoadedMenus.current = false;
  }, [outlet?.code, customerId]);

  if (isLoading || isCancelled) {
    return (
      <SafeAreaView className="flex-1 bg-white items-center justify-center">
        <ActivityIndicator size={50} color={color.primary.DEFAULT} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      className="flex-1 pt-3 bg-primary-800"
      style={{
        marginBottom: -bottom,
      }}>
      <StatusBar style="auto" />
      <View
        className="flex flex-col px-container mb-4"
        // style={{
        //   paddingTop: Platform.OS === "ios" ? 100 : StatusBar.currentHeight,
        // }}
      >
        <Image
          source={require("@/assets/images/banner-bg-3.png")}
          className="self-start h-32 w-52 absolute top-0 left-24"
          resizeMode="contain"
        />
        <View className="flex flex-row items-center justify-between">
          <Pressable
            className="flex flex-row items-center bg-primary-700 rounded-full p-3"
            onPress={() => {
              setActiveTabUI("tabbar");
              router.replace("/home");
              setActiveTab("home");
            }}>
            <Icon name="ArrowLeft" size={24} color={color.primary.DEFAULT} />
          </Pressable>

          <View className="flex flex-row items-center">
            <Pressable
              className="flex flex-col mr-2"
              onPress={() => {
                if (!isAuthenticated) {
                  router.replace("/login");
                  return;
                }

                router.replace("/(rewards)");
                setActiveTabUI("none");
                setActiveTab("rewards");
              }}>
              <View className="flex flex-row items-center px-4 py-2 bg-[#E7F2DD] rounded-full">
                <View className="flex flex-col justify-center">
                  <View className="flex flex-row items-center">
                    <Image
                      source={require("@/assets/images/icons/rewards.png")}
                      className="w-6 h-6"
                      resizeMode="contain"
                    />
                    <Text className="text-base text-primary font-alfredinoSemirounded ml-2">
                      Rewards
                    </Text>
                  </View>
                </View>
              </View>
            </Pressable>
            <CustomButton
              title={recievingMethod as string}
              handlePress={() => {
                if (!isAuthenticated) {
                  router.replace("/login");
                  return;
                }

                toggleDropdown();
              }}
              containerStyles="px-4 bg-primary-500"
              textStyles="font-alfredinoSemirounded text-base text-primary"
              rightIcon={
                <Icon
                  name={isDropdownMenuShow ? "ChevronUp" : "ChevronDown"}
                  size={24}
                  color={color.primary.DEFAULT}
                />
              }
            />
            {/* <Pressable
              className="flex flex-row items-center bg-primary-700 rounded-full p-2 ml-2"
              onPress={onPressShowCart}>
              <Image
                source={require("@/assets/images/icons/cart.png")}
                className="w-7 h-7"
                resizeMode="cover"
              />
            </Pressable> */}
          </View>
        </View>
      </View>

      {isDropdownMenuShow && (
        <Animated.View
          className="flex flex-row absolute top-36 right-0 z-50 bg-white rounded-xl p-2 mx-container"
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
          <Pressable
            onPress={() => {
              // setActiveTab("order");
              // setRecievingMethod("Delivery");
              // setIsRecievingMethodModalShow(false);
              // if (!recievingMethod) {
              //   router.navigate("/order");
              // }
              alert("Coming Soon!");
              hideDropdown();
            }}
            className="flex flex-col items-center flex-1 opacity-50">
            <Image
              source={require("@/assets/images/icons/delivery.png")}
              className="self-center h-44 w-44"
              resizeMode="contain"
            />
            <Text className="text-2xl text-primary font-alfredinoSemirounded">
              Delivery
            </Text>
            <Text className="text-center text-xs text-primary font-alfredinoSemirounded uppercase ">
              Coming Soon!
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setActiveTab("order");
              setRecievingMethod("Pickup");
              setIsRecievingMethodModalShow(false);
              hideDropdown();
            }}
            className="flex flex-col items-center flex-1">
            <Image
              source={require("@/assets/images/icons/pickup.png")}
              className="self-center h-44 w-44"
              resizeMode="contain"
            />
            <Text className="text-2xl text-primary font-alfredinoSemirounded">
              Pickup
            </Text>
          </Pressable>
        </Animated.View>
      )}

      <View
        className="flex flex-row mx-container bg-white rounded-xl z-10"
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
        <Pressable
          onPress={() => {
            if (!isAuthenticated) {
              router.replace("/login");
              return;
            }

            setActiveTabUI("none");
            return router.replace("/(outlet)");
          }}
          className="flex-1 bg-white rounded-xl pr-2 justify-start flex flex-row items-center">
          {recievingMethod === "Pickup" ? (
            <Image
              source={require("@/assets/images/icons/pickup.png")}
              className="self-end h-24 w-24"
              resizeMode="contain"
            />
          ) : (
            <Image
              source={require("@/assets/images/icons/delivery.png")}
              className="self-end h-24 w-24"
              resizeMode="contain"
            />
          )}
          <View className="flex-1">
            <Text
              className="text-base font-jostBold text-primary"
              numberOfLines={1}
              ellipsizeMode="tail">
              {outlet?.name || nearestLocation?.location?.name || "Location"}
            </Text>
            <Text
              className="text-xs font-jostRegular text-primary"
              numberOfLines={1}
              ellipsizeMode="tail">
              {outlet?.address ||
                nearestLocation?.location?.address ||
                "Address"}
            </Text>

            {(outlet?.service_hours?.Status === "Open" ||
              outlet?.service_hours?.Status === "Closed" ||
              nearestLocation?.location?.service_hours?.Status === "Open" ||
              nearestLocation?.location?.service_hours?.Status === "Closed") &&
              serviceHoursParsing(
                outlet?.service_hours ??
                  nearestLocation?.location?.service_hours,
              )}
          </View>
        </Pressable>
      </View>

      <View className="bg-white flex-1 -mt-10 pt-7">
        <View className="flex flex-row flex-1">
          {Boolean((categories || []).length) && (
            <View
              className="my-7 w-24"
              style={{
                backgroundColor: color.secondary[100],
                paddingHorizontal: 4,
                paddingVertical: 24,
                borderTopEndRadius: 64,
                borderBottomRightRadius: 64,
                alignSelf: "flex-start",
              }}>
              <FlatList
                ref={categoryScrollViewRef}
                data={categories || []}
                keyExtractor={item => item.title}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                  flexGrow: 1,
                  paddingBottom: 50,
                }}
                onScrollToIndexFailed={info => {
                  console.warn("Scroll failed for category:", info);
                }}
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => handlePressCategory(item.title)}
                    className="flex flex-col items-center mb-4 w-20">
                    {item.activeIcon ? (
                      selectedCategory?.title !== item.title ? (
                        <Image
                          source={{
                            uri: item?.icon ?? item?.activeIcon,
                          }}
                          className="self-center w-8 h-8 mb-2"
                          resizeMode="contain"
                        />
                      ) : (
                        <Image
                          source={{
                            uri: item?.activeIcon,
                          }}
                          className="self-center w-8 h-8 mb-2"
                          resizeMode="contain"
                        />
                      )
                    ) : (
                      <View
                        className={`w-8 h-8 rounded-full mb-2 ${
                          selectedCategory?.title !== item.title
                            ? "bg-primary-500"
                            : "bg-primary"
                        }`}
                      />
                    )}
                    <Text
                      className={`text-center font-jostBold text-[11px] mb-2 uppercase ${
                        selectedCategory?.title !== item.title
                          ? "text-primary-500"
                          : "text-primary"
                      }`}>
                      {item.title.includes("-")
                        ? item.title.split("-").map((line, index) => (
                            <Text key={index}>
                              {line}
                              {index === 0 && "\n"}
                            </Text>
                          ))
                        : item.title}
                    </Text>
                  </Pressable>
                )}
              />
            </View>
          )}

          <View className="flex-1">
            {!Boolean((menus || []).length) && (
              <View className="flex-1 flex justify-center items-center">
                <Text className="text-primary text-xl font-alfredinoSemirounded uppercase">
                  No menu found!
                </Text>
              </View>
            )}
            {Boolean((menus || []).length) && (
              <FlashList
                ref={menuScrollViewRef}
                data={menus || []}
                estimatedItemSize={2000}
                keyExtractor={item => item.title.toString()}
                onLayout={event => setMenuViewLayout(event.nativeEvent.layout)}
                overScrollMode="never"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                  padding: size.xs * 2,
                  paddingBottom:
                    Platform.OS === "ios" ? bottom * 4 : bottom * 3,
                }}
                viewabilityConfig={viewabilityConfig}
                onViewableItemsChanged={onViewableItemsChanged}
                renderItem={({ item }) => (
                  <View>
                    <Text className="text-primary text-2xl font-alfredinoSemirounded uppercase mt-4">
                      {item.title}
                    </Text>

                    <FlashList
                      data={item.items || []}
                      keyExtractor={item => item.Id.toString()}
                      scrollEnabled={false}
                      estimatedItemSize={1000}
                      numColumns={2}
                      showsVerticalScrollIndicator={false}
                      renderItem={({ item }: { item: Item }) => (
                        <MenuItem
                          item={item}
                          menuViewLayout={menuViewLayout as LayoutRectangle}
                        />
                      )}
                      ListEmptyComponent={() => (
                        <View className="flex flex-row justify-center items-center">
                          <Text className="text-primary text-base font-jostRegular">
                            No menu available
                          </Text>
                        </View>
                      )}
                    />
                  </View>
                )}
              />
            )}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default OrderScreen;
