import { View, Pressable, Image, Animated, Text } from "react-native";
import React, { useEffect, useState, useRef, useCallback } from "react";
import { Href, router } from "expo-router";
import { useOrderStore } from "@/store/order.store";
import { Tabs, useTabsStore } from "@/store/tabs.store";
import { useAuthStore } from "@/store/auth.store";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TABS = [
  {
    id: 1,
    name: "home",
    route: "/home",
    icon: require("@/assets/images/icons/home.png"),
    activeIcon: require("@/assets/images/icons/home-active.png"),
  },
  {
    id: 2,
    name: "order",
    route: "/order",
    icon: require("@/assets/images/icons/menus.png"),
    activeIcon: require("@/assets/images/icons/menus-active.png"),
  },
  {
    id: 3,
    name: "rewards",
    route: "/(rewards)",
    icon: require("@/assets/images/icons/rewards.png"),
    activeIcon: require("@/assets/images/icons/rewards-active.png"),
  },
  {
    id: 4,
    name: "profile",
    route: "/(profile)",
    icon: require("@/assets/images/icons/profile.png"),
    activeIcon: require("@/assets/images/icons/profile-active.png"),
  },
] as const;

const TabBar = () => {
  const { bottom } = useSafeAreaInsets();
  const activeTab = useTabsStore(({ activeTab }) => activeTab);
  const setActiveTab = useTabsStore(({ setActiveTab }) => setActiveTab);
  const recievingMethod = useOrderStore(
    ({ recievingMethod }) => recievingMethod,
  );
  const setIsRecievingMethodModalShow = useOrderStore(
    ({ setIsRecievingMethodModalShow }) => setIsRecievingMethodModalShow,
  );
  const isAuthenticated = useAuthStore(
    ({ isAuthenticated }) => isAuthenticated,
  );

  const [tabWidth, setTabWidth] = useState(0);
  const [positionLeftCurrentTab, setPositionLeftCurrentTab] = useState(0);

  const translateX = useRef(new Animated.Value(0)).current;
  const marginTop = useRef(new Animated.Value(8)).current;
  const labelOpacity = useRef(new Animated.Value(0)).current;

  const onTabClicked = (tab: Tabs, route: Href, index: number) => {
    if (activeTab === tab) return;

    if (!isAuthenticated && (tab === "profile" || tab === "rewards")) {
      router.replace("/login");
      return;
    }

    if (!recievingMethod && tab === "order") {
      setIsRecievingMethodModalShow(true);
      return;
    }

    setActiveTab(tab);
    Animated.spring(translateX, {
      toValue: index * tabWidth,
      useNativeDriver: true,
    }).start();

    router.replace(route);
  };

  useEffect(() => {
    if (!Boolean(activeTab)) setActiveTab("home");
    else
      Animated.spring(translateX, {
        toValue: TABS.findIndex(tab => tab.name === activeTab) * tabWidth,
        useNativeDriver: true,
      }).start();

    setPositionLeftCurrentTab(() => {
      switch (activeTab) {
        case "home":
          return 8;
        case "order":
          return 14;
        case "rewards":
          return 133;
        case "profile":
          return 188;
        default:
          return 0;
      }
    });

    const isActive = TABS.findIndex(tab => tab.name === activeTab) !== -1;

    Animated.timing(marginTop, {
      toValue: isActive ? 0 : 8,
      duration: 200,
      useNativeDriver: false,
    }).start();

    Animated.timing(labelOpacity, {
      toValue: isActive ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  // useEffect(() => {
  //   setActiveTab("home");
  // }, []);

  return (
    <View
      className="flex flex-row p-2 rounded-full bg-primary-200 self-center absolute"
      style={{
        bottom: bottom,
      }}>
      {/* Sliding background indicator */}
      <Animated.View
        style={{
          position: "absolute",
          marginVertical: 8,
          left: positionLeftCurrentTab,
          width: tabWidth,
          height: "100%",
          backgroundColor: "white",
          borderRadius: 50,
          transform: [{ translateX }],
        }}
      />

      {/* Tabs */}
      {TABS.map((tab, index) => {
        const tabIsActive = activeTab === tab.name;
        return (
          <Pressable
            key={tab.id}
            onPress={() =>
              tab.route && onTabClicked(tab.name as Tabs, tab.route, index)
            }
            className="px-4 py-2 rounded-full mr-1"
            onLayout={({ nativeEvent }) =>
              setTabWidth(nativeEvent.layout.width)
            }>
            <View className="flex flex-col items-center justify-center">
              <Image
                source={tabIsActive ? tab.activeIcon : tab.icon}
                className="w-6 h-6"
                style={{ marginTop: tabIsActive ? 0 : 10 }}
                resizeMode="contain"
              />
              {tabIsActive && (
                <Animated.Text
                  className="text-primary font-jostMedium"
                  style={{
                    fontSize: 10,
                    opacity: labelOpacity,
                  }}>
                  {tab.name?.charAt(0).toUpperCase() + tab.name?.slice(1)}
                </Animated.Text>
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
};

export default TabBar;
