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
import { router, useFocusEffect } from "expo-router";
import CustomButton from "@/components/CustomButton";
import { useOrderStore } from "@/store/order.store";
import useTabBar from "@/context/TabBarContext";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { useBoolean } from "@/hooks/useBoolean";
import { useDebounce } from "@uidotdev/usehooks";
import { Location } from "@/types/Response/NearestLocationResponseType";
import { useAuthStore } from "@/store/auth.store";
import useClearOrderWarning from "@/context/ClearOrderWarningContext";
import { useOutletStore } from "@/store/outlet.store";
import { OUTLET } from "@/lib/endpoints";
import { useNearestLocationStore } from "@/store/nearest-location.store";
import useCartStore from "@/store/cart.store";
import { Outlet } from "@/types/Model/OutletType";
import useAuth from "@/context/AuthContext";
import useRequest from "@/hooks/useRequest";
import moment from "moment";
import { serviceHoursParsing } from "@/utils";
import useLoading from "@/context/LoadingContext";
import analytics from "@/services/firebase-analytics";

const OutletScreen = () => {
  const color = useColorPalette();
  const { showWarning, isYes } = useClearOrderWarning();
  const { setOutlet, outlet: currentOutlet, setIsClosed } = useOutletStore();
  const { nearestLocation } = useNearestLocationStore();
  const { loadingOn, loadingOff } = useLoading();
  const [isOutletLoading, outletLoadingOn, outletLoadingOff] = useBoolean(true);

  const request = useRequest(
    () => {
      outletLoadingOn();
      loadingOn();
    },
    () => {
      outletLoadingOff();
      loadingOff();
    }
  );
  const { recievingMethod, setIsRecievingMethodModalShow } = useOrderStore();
  const { setActiveTabUI } = useTabBar();
  const { customerId } = useAuthStore();
  const { cart } = useCartStore();
  const { getCustomerLocation, updateCustomerLocation } = useAuth();

  const [searchOutlet, setSearchOutlet] = useState("");
  const [outlets, setOutlets] = useState<Outlet[]>([]);
  const [selectedOutlet, setSelectedOutlet] = useState<Outlet | null>(
    currentOutlet ?? null
  );
  const debounceSearchOutlet = useDebounce(searchOutlet, 300);
  const [error, setError] = useState("");

  const getOutlets = async (signal: AbortSignal) => {
    outletLoadingOn();
    loadingOn();
    const response = await request.post(
      OUTLET.getOutlets,
      {
        customer_id: customerId,
      },
      {
        signal,
      }
    );

    if (response.isCancel) return;
    if (!response.success) {
      if (Boolean(response.data?.error)) {
        setError(response.data.error);
      }

      outletLoadingOff();
      loadingOff();
      alert(response.errorMessage);
      return;
    }

    setOutlets(response.data?.locations || []);
    outletLoadingOff();
    loadingOff();
  };

  const handleSelectOutlet = (outlet: Outlet) => {
    if (
      currentOutlet?.code !== outlet?.code &&
      (cart.cart.length !== 0 || cart.unavailable_items.length !== 0)
    ) {
      showWarning();
      setSelectedOutlet(outlet);
    } else {
      setOutlet(outlet);
      setSelectedOutlet(outlet);
      router.replace("/order");
    }

    setIsClosed(outlet?.service_hours?.Status === "Closed");
  };

  useEffect(() => {
    if (isYes) {
      setActiveTabUI("tabbar");
      router.replace("/order");
    }
  }, [isYes]);

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();

      const fetch = async () => {
        outletLoadingOn();
        loadingOn();
        await getCustomerLocation();
        await updateCustomerLocation();

        // await new Promise(resolve => setTimeout(resolve, 2000));

        await getOutlets(controller.signal);

        //log to firebase
        await analytics().logScreenView({
          screen_class: "Nearest Outlet Screen",
          screen_name: "Nearest Outlet Screen",
        });

        outletLoadingOff();
        loadingOff();
      };

      fetch();
      return () => {
        controller.abort();
      };
    }, [])
  );

  useEffect(() => {
    if (isYes) {
      setOutlet(selectedOutlet);
    }
  }, [isYes]);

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
            onPress={() => router.replace("/order")}>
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
        <Pressable
          onPress={() => router.replace("/(outlet)/state")}
          className="flex-1 bg-white rounded-full p-3 justify-start flex flex-row items-center">
          <Icon name="MapPin" size={24} color={color.primary[200]} />
          <Text className="text-base ml-2 font-jostRegular text-gray">
            Search for Koppiku Outlet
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
                Number(currentOutlet?.coordinates?.latitude ?? 0) ||
                Number(nearestLocation?.location?.coordinates?.latitude ?? 0),
              longitude:
                Number(currentOutlet?.coordinates?.longitude ?? 0) ||
                Number(nearestLocation?.location?.coordinates?.longitude ?? 0),
            },
            pitch: 0,
            heading: 0,
            altitude: 1000,
            zoom: 18,
          }}
          initialRegion={{
            latitude:
              Number(currentOutlet?.coordinates?.latitude ?? 0) ||
              Number(nearestLocation?.location?.coordinates?.latitude ?? 0),
            longitude:
              Number(currentOutlet?.coordinates?.longitude ?? 0) ||
              Number(nearestLocation?.location?.coordinates?.longitude ?? 0),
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
            refreshing={isOutletLoading}
            onRefresh={() => {
              const controller = new AbortController();

              const fetch = async () => {
                outletLoadingOn();
                await getCustomerLocation();
                updateCustomerLocation();

                await new Promise(resolve => setTimeout(resolve, 2000));

                await getOutlets(controller.signal);
                outletLoadingOff();
              };

              fetch();

              return () => {
                controller.abort();
              };
            }}
            tintColor={color.primary.DEFAULT}
          />
        }>
        <View className="px-container pt-4">
          {!isOutletLoading && outlets.length > 0 && (
            <Text className="text-base font-jostMedium text-primary mb-4">
              Select your Koppiku Outlet
            </Text>
          )}

          {/* Near You */}
          {!isOutletLoading &&
            outlets.map((outlet, index) => (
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
                    {outlet.distance} km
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

                {outlet.code === currentOutlet?.code ? (
                  <View className="w-4 h-4 border-4 border-primary rounded-full" />
                ) : (
                  <View className="w-5 h-5 border-2 border-primary rounded-full" />
                )}
              </Pressable>
            ))}

          {/* {isOutletLoading && (
            <ActivityIndicator
              animating
              size="large"
              color={color.primary.DEFAULT}
            />
          )} */}

          {outlets.length === 0 && !isOutletLoading && !Boolean(error) && (
            <Text className="text-base font-jostMedium text-primary mt-4 mb-4 text-center">
              No outlet Found. {"\n"}
              Search your outlet of your choice.
            </Text>
          )}

          {Boolean(error) && !isOutletLoading && (
            <Text className="text-base font-jostMedium text-primary mt-4 mb-4 text-center">
              {error}
            </Text>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default OutletScreen;
