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
import React, { useCallback, useEffect, useState } from "react";
import Icon from "@/components/Icon";
import useColorPalette from "@/hooks/useColorPalette";
import { router, useFocusEffect, useGlobalSearchParams } from "expo-router";
import CustomButton from "@/components/CustomButton";
import { useOrderStore } from "@/store/order.store";
import useTabBar from "@/context/TabBarContext";
import { useOutletStore } from "@/store/outlet.store";
import useOutlet from "@/hooks/useOutlet";
import useLoading from "@/context/LoadingContext";
import useClearOrderWarning from "@/context/ClearOrderWarningContext";
import { Outlet } from "@/types/Model/OutletType";
import MapView, { PROVIDER_GOOGLE } from "react-native-maps";
import { useNearestLocationStore } from "@/store/nearest-location.store";
import useCartStore from "@/store/cart.store";
import moment from "moment";
import { serviceHoursParsing } from "@/utils";

const StateOutletsScreen = () => {
  const { code, name } = useGlobalSearchParams();
  const color = useColorPalette();
  const { isLoading } = useLoading();
  const { setActiveTabUI } = useTabBar();
  const { getOutletsByState, stateOutlets } = useOutlet();
  const { showWarning, isYes } = useClearOrderWarning();
  const { nearestLocation } = useNearestLocationStore();
  const { cart } = useCartStore();

  const { recievingMethod, setIsRecievingMethodModalShow } = useOrderStore();
  const { setOutlet, outlet: currentOutlet, setIsClosed } = useOutletStore();

  const [selectedOutlet, setSelectedOutlet] = useState<Outlet | null>(
    currentOutlet ?? null
  );

  const handleSelectOutlet = (outlet: Outlet) => {
    if (
      currentOutlet?.code !== outlet?.code &&
      (cart.cart.length !== 0 || cart.unavailable_items.length !== 0)
    ) {
      showWarning();
      setSelectedOutlet(outlet);
    } else {
      setSelectedOutlet(outlet);
      setOutlet(outlet);
      router.replace("/order");
    }

    setIsClosed(outlet?.service_hours?.Status === "Closed");
  };

  useEffect(() => {
    if (isYes) {
      setOutlet(selectedOutlet as Outlet);
      router.replace("/order");
    }
  }, [isYes]);

  useFocusEffect(
    useCallback(() => {
      if (!code) {
        router.back();
        alert("Something went wrong. Please try again.");
        return;
      }

      const controller = new AbortController();
      const { signal } = controller;

      getOutletsByState(code as string, signal);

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
            onPress={() => router.replace("/(outlet)/state")}>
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
          onPress={() => router.back()}
          className="flex-1 bg-white rounded-full p-3 justify-start flex flex-row items-center">
          <Icon name="MapPin" size={24} color={color.primary.DEFAULT} />
          <Text className="text-base ml-2 font-jostRegular text-primary">
            {currentOutlet?.name ||
              nearestLocation?.location?.name ||
              "No location"}
          </Text>
        </Pressable>
      </View>

      <View
        className="-mt-7"
        style={{
          height: "40%",
          width: "100%",
        }}>
        <MapView
          provider={PROVIDER_GOOGLE}
          scrollEnabled={false}
          zoomTapEnabled={false}
          zoomEnabled={false}
          showsIndoorLevelPicker={false}
          style={{
            width: "100%",
            height: "100%",
          }}
          camera={{
            center: {
              latitude:
                Number(currentOutlet?.coordinates?.latitude) ||
                Number(nearestLocation?.location?.coordinates?.latitude),
              longitude:
                Number(currentOutlet?.coordinates?.longitude) ||
                Number(nearestLocation?.location?.coordinates?.longitude),
            },
            pitch: 0,
            heading: 0,
            altitude: 1000,
            zoom: 18,
          }}
          initialRegion={{
            latitude:
              Number(currentOutlet?.coordinates?.latitude) ||
              Number(nearestLocation?.location?.coordinates?.latitude),
            longitude:
              Number(currentOutlet?.coordinates?.longitude) ||
              Number(nearestLocation?.location?.coordinates?.longitude),
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}></MapView>
        <View className="absolute bottom-[50%] left-[40%]">
          <View
            className="flex flex-row items-center bg-white p-1 border border-primary"
            style={{
              borderRadius: 4,
            }}>
            <View className="-mt-6">
              <Icon name="MapPin" size={32} color={color.primary.DEFAULT} />
            </View>
            <Text className="text-sm font-alfredinoSemirounded text-primary uppercase">
              {(currentOutlet?.name || nearestLocation?.location?.name) ??
                "Koppiku Plaza Mont Kiara"}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              if (!code) {
                router.back();
                alert("Something went wrong. Please try again.");
                return;
              }

              const controller = new AbortController();
              const { signal } = controller;

              getOutletsByState(code as string, signal);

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
        {!Boolean(stateOutlets?.length) && (
          <View className="flex-1 flex justify-center items-center">
            <Text className="text-xl text-primary font-alfredinoSemirounded uppercase">
              No outlet found!
            </Text>
          </View>
        )}
        {Boolean(stateOutlets?.length) && (
          <View className="px-container pt-4">
            <Text className="text-xl font-alfredinoSemirounded uppercase gon text-primary mb-4">
              {name}
            </Text>

            <Text className="text-sm font-jostMedium text-primary mb-4">
              Select your Koppiku Outlet
            </Text>

            {(stateOutlets || []).map((outlet, index) => (
              <Pressable
                key={outlet.code}
                onPress={() => handleSelectOutlet(outlet)}
                className="bg-white flex flex-row items-center border border-primary-500 p-3 rounded-2xl mb-4"
                style={{
                  opacity: outlet?.service_hours?.Status !== "Open" ? 0.5 : 1,
                }}>
                <View className="flex flex-col justify-center items-center self-center mr-2">
                  <Image
                    source={require("@/assets/images/icons/outlet-location.png")}
                    className="self-center w-6 h-6 mb-1"
                    resizeMode="contain"
                  />
                  <Text className="text-xs font-jostRegular text-primary-300">
                    {outlet?.distance || 0} km
                  </Text>
                </View>

                <View className="flex flex-col flex-1">
                  <Text
                    numberOfLines={1}
                    className="text-xl font-alfredinoSemirounded text-primary mb-1 uppercase">
                    {outlet.name}
                  </Text>
                  <Text
                    numberOfLines={1}
                    className="text-sm font-jostRegular text-primary mb-1">
                    {outlet.address}
                  </Text>
                  {(outlet?.service_hours?.Status === "Open" ||
                    outlet?.service_hours?.Status === "Closed") &&
                    serviceHoursParsing(outlet?.service_hours)}
                </View>

                {outlet.code === currentOutlet?.code ||
                nearestLocation?.location?.code === outlet.code ? (
                  <View className="w-4 h-4 border-4 border-primary rounded-full" />
                ) : (
                  <View className="w-5 h-5 border-2 border-primary rounded-full" />
                )}
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default StateOutletsScreen;
