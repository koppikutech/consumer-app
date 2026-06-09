import { View, Text, Image, Pressable, ScrollView } from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { router, useFocusEffect, useGlobalSearchParams } from "expo-router";
import Icon from "@/components/Icon";
import useColorPalette from "@/hooks/useColorPalette";
import CustomButton from "@/components/CustomButton";
import useCarousel from "@/hooks/useCarousel";
import ImageFallback from "@/components/ImageFallback";
import { useOrderStore } from "@/store/order.store";
import BannerType from "@/types/Model/Banner/BannerType";
import analytics from "@/services/firebase-analytics";

const CarouselScreen = () => {
  const { id } = useGlobalSearchParams();
  const color = useColorPalette();
  const { getBanners, banners } = useCarousel();
  const [banner, setBanner] = useState<BannerType | null>(null);
  const recievingMethod = useOrderStore(
    ({ recievingMethod }) => recievingMethod
  );

  const setIsRecievingMethodModalShow = useOrderStore(
    ({ setIsRecievingMethodModalShow }) => setIsRecievingMethodModalShow
  );

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      const { signal } = controller;

      getBanners(signal);

      return () => {
        controller.abort();
      };
    }, [])
  );

  useEffect(() => {
    if (banners.length > 0 && Boolean(id)) {
      const banner = banners.find(banner => banner.id === Number(id as string));

      if (banner) {
        setBanner(banner);
      }
    }

    //log to firebase
    const logFirebase = async () => {
      await analytics().logScreenView({
        screen_class: "Carousel Screen",
        screen_name: "Carousel Screen",
      });
    };

    logFirebase();
    return () => {
      setBanner(null);
    };
  }, [banners, id]);

  return (
    <View className="flex-1 bg-white">
      <Pressable
        className="flex flex-row items-center bg-white rounded-full p-2 absolute z-10 left-[30px] top-[50px]"
        onPress={() => router.back()}>
        <Icon name="ArrowLeft" size={20} color={color.primary.DEFAULT} />
      </Pressable>

      {/* <View className="bg-gold h-80 w-full opacity-70" /> */}

      {/* <Image
        source={{ uri: `${BASE_URL}/${banner?.banner_image}` }}
        className="h-[500px] w-full"
        resizeMode="cover"
      /> */}
      {Boolean(banner) && (
        <ImageFallback
          source={{ uri: banner?.banner_image }}
          viewStyle={{
            width: "100%",
            height: 500,
          }}
          imageStyle={{
            width: "100%",
            height: 500,
            borderRadius: 0,
          }}
          resizeMode="cover"
        />
      )}
      <ScrollView
        contentContainerStyle={{
          padding: 30,
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={false}
        overScrollMode="never">
        <View className="flex-1">
          {Boolean(banner?.is_new) && (
            <View className="bg-secondary-100 rounded-full px-4 py-1 self-start mb-2">
              <Text className="self-start font-alfredinoSemirounded text-sm text-primary">
                New!
              </Text>
            </View>
          )}

          <Text className="text-3xl font-alfredinoSemirounded mt-0 text-primary">
            {banner?.name}
          </Text>

          <Text className="text-base mt-2 font-jostMedium text-primary">
            {banner?.content}
          </Text>

          {Boolean(banner?.footer_note) && (
            <View className="bg-primary-900 border border-primary-500 p-6 rounded-xl flex flex-row items-center mt-4">
              <Image
                source={require("@/assets/images/icons/ok.png")}
                className="w-16 h-16"
                resizeMode="contain"
              />
              <Image
                source={require("@/assets/images/icons/star.png")}
                className="w-10 h-10 absolute -top-4 -right-4"
                resizeMode="contain"
              />
              <Image
                source={require("@/assets/images/icons/star.png")}
                className="w-8 h-8 absolute -left-4 -bottom-4"
                resizeMode="contain"
              />

              <Text className="text-xl font-alfredinoSemirounded text-primary ml-3 pr-4">
                {banner?.footer_note}
              </Text>
            </View>
          )}
        </View>

        {Boolean(banner?.product_id) && (
          <CustomButton
            textStyles="font-alfredinoSemirounded text-xl"
            containerStyles="mt-8"
            handlePress={() => {
              if (!recievingMethod) {
                setIsRecievingMethodModalShow(true);
                return;
              }

              if (!Boolean(banner?.product) || !Boolean(banner?.product?.code))
                return alert("Product not found!");
              router.navigate({
                pathname: "/(product)",
                params: {
                  ItemCode: banner?.product?.code,
                },
              });
            }}
            title="Order Now"
          />
        )}
      </ScrollView>
    </View>
  );
};

export default CarouselScreen;
