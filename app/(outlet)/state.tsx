import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  Platform,
  StatusBar,
  RefreshControl,
} from "react-native";
import React, { useCallback } from "react";
import Icon from "@/components/Icon";
import useColorPalette from "@/hooks/useColorPalette";
import { router, useFocusEffect } from "expo-router";
import CustomButton from "@/components/CustomButton";
import { useOrderStore } from "@/store/order.store";
import useTabBar from "@/context/TabBarContext";
import { useAuthStore } from "@/store/auth.store";
import { useOutletStore } from "@/store/outlet.store";
import useGlobalRequest from "@/context/RequestContext";
import useOutlet from "@/hooks/useOutlet";
import useLoading from "@/context/LoadingContext";

const STATE = [
  {
    code: "kl",
    name: "Kuala Lumpur",
  },
  {
    code: "s",
    name: "Selangor",
  },
  {
    code: "",
    name: "Pahang",
  },
];

const StateScreen = () => {
  const color = useColorPalette();
  const { isLoading } = useLoading();
  const { states, getStates } = useOutlet();
  const { setActiveTabUI } = useTabBar();

  const { recievingMethod, setIsRecievingMethodModalShow } = useOrderStore();

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      const { signal } = controller;

      getStates(signal);

      return () => {
        controller.abort();
      };
    }, [])
  );

  return (
    <View className="flex-1 bg-white pt-container">
      <View
        className="flex flex-col bg-primary-800 -mx-container -mt-container p-container pb-8"
        style={{
          paddingTop: Platform.OS === "ios" ? 100 : StatusBar.currentHeight,
        }}>
        <Image
          source={require("@/assets/images/banner-bg-3.png")}
          className="self-start h-32 w-52 absolute top-12 left-24"
          resizeMode="contain"
        />
        <View className="flex flex-row items-end justify-between mx-container mb-2">
          <Pressable
            className="flex flex-row items-center bg-primary-700 rounded-full p-3"
            onPress={() => router.replace("/(outlet)")}>
            <Icon name="ArrowLeft" size={24} color={color.primary.DEFAULT} />
          </Pressable>
          <View className="flex flex-row items-center">
            <CustomButton
              title={recievingMethod as string}
              handlePress={() => setIsRecievingMethodModalShow(true)}
              containerStyles="px-8 bg-primary-500"
              textStyles="font-alfredinoSemirounded text-base text-primary"
              rightIcon={
                <Icon
                  name="ChevronDown"
                  size={24}
                  color={color.primary.DEFAULT}
                />
              }
            />
          </View>
        </View>
      </View>

      <View
        className="flex flex-row mx-container bg-white rounded-full -mt-7 z-10"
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
        {/* <Input
          title=""
          placeholder="Search for Koppiku Outlet"
          otherStyles="flex-1 bg-white rounded-full p-3"
          inputContainerStyles="border-0"
          className="text-base font-jostRegular text-primary"
          leftIcon={
            <View className="ml-2">
              <Icon name="Search" size={24} color={color.primary.DEFAULT} />
            </View>
          }
          handleChangeText={text => setSearchOutlet(text)}
        /> */}
        <Pressable
          onPress={() => router.replace("/(outlet)")}
          className="flex-1 bg-white rounded-full p-3 justify-start flex flex-row items-center">
          <Icon name="MapPin" size={24} color={color.primary[200]} />
          <Text className="text-base ml-2 font-jostRegular text-gray">
            Search for Koppiku Outlet
          </Text>
        </Pressable>
      </View>

      <ScrollView
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              const controller = new AbortController();
              const { signal } = controller;

              getStates(signal);

              return () => {
                controller.abort();
              };
            }}
            tintColor={color.primary.DEFAULT}
          />
        }
        contentContainerStyle={{
          flexGrow: 1,
        }}>
        {!Boolean(states) && (
          <View className="flex-1 flex justify-center items-center">
            <Text className="text-xl text-primary font-alfredinoSemirounded uppercase">
              No state found!
            </Text>
          </View>
        )}
        {Boolean(states) && (
          <>
            <View className="px-container pt-4">
              <Text className="text-sm font-jostMedium text-primary mb-4">
                Select your Koppiku Outlet
              </Text>
            </View>

            {(states || []).map(state => (
              <Pressable
                key={state.code}
                onPress={() =>
                  router.replace({
                    pathname: "/(outlet)/state-outlets",
                    params: {
                      code: state.code,
                      name: state.name,
                    },
                  })
                }
                className="mx-container mb-2">
                <View className="bg-primary-900 rounded-xl p-4 h-32 flex items-center justify-center">
                  <Text className="font-alfredinoSemirounded uppercase text-2xl text-primary text-center">
                    {state.name}
                  </Text>
                </View>
              </Pressable>
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
};

export default StateScreen;
