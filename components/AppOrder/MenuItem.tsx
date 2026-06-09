import { View, Text, Pressable, Image, LayoutRectangle } from "react-native";
import React, { memo } from "react";
import { Item } from "@/types/Response/NearestLocationResponseType";
import { router } from "expo-router";
import { useTabsUIStore } from "@/store/tabui.store";
import ImageFallback from "../ImageFallback";
import { VisibilitySensor } from "@futurejj/react-native-visibility-sensor";
import useSize from "@/hooks/useSize";
import { AntDesign, Entypo, MaterialCommunityIcons } from "@expo/vector-icons";
import useColorPalette from "@/hooks/useColorPalette";
import useCart from "@/hooks/useCart";
import useDuplicateMenu from "@/context/DuplicateMenuContext";
import { useOutletStore } from "@/store/outlet.store";

const SHADOW = {
  shadowColor: "#000",
  shadowOffset: {
    width: 0,
    height: 1,
  },
  shadowOpacity: 0.22,
  shadowRadius: 2.22,
  elevation: 3,
};

const MenuItem = memo(
  ({
    item,
    menuViewLayout,
  }: {
    item: Item;
    menuViewLayout: LayoutRectangle;
  }) => {
    const { setActiveTabUI } = useTabsUIStore();
    const size = useSize();
    const { get } = useCart();
    const { isClosed } = useOutletStore();
    const color = useColorPalette();
    // const { modalShow, setMenuItemCode } = useDuplicateMenu();

    const [isVisible, setIsVisible] = React.useState(false);

    const calculateItemWidth = (layoutWidth: number): number =>
      layoutWidth / 2 - size.xs * 4;

    const onItemPress = async () => {
      const controller = new AbortController();

      const response = await get(controller.signal);
      if (!response) return controller.abort();

      // const itemExists = (response?.cart || []).find(
      //   cartItem => cartItem.item_code === item.ItemCode
      // );

      // if (itemExists) {
      //   setMenuItemCode(item.ItemCode);
      //   return modalShow();
      // }

      return router.navigate({
        pathname: "/(product)",
        params: {
          Id: item.Id,
          ItemCode: item.ItemCode,
        },
      });
    };

    return (
      <VisibilitySensor
        onChange={isVisible => setIsVisible(isVisible)}
        collapsable={false}>
        <Pressable
          key={item.Id}
          onPress={() => {
            router.navigate({
              pathname: "/(product)",
              params: {
                Id: item.Id,
                ItemCode: item.ItemCode,
              },
            });
            setActiveTabUI("order");
          }}
          className="bg-white border-[0.5px] border-primary-500 p-4 rounded-3xl my-2 mr-4"
          style={{
            width: calculateItemWidth(menuViewLayout?.width || 0),
            opacity: item.Status !== "A" || isClosed ? 0.5 : 1,
            ...(item.Status === "A" && SHADOW),
          }}
          disabled={item.Status !== "A" || isClosed}>
          <View>
            {isVisible ? (
              Boolean(item.Thumbnail.trim()) ? (
                <ImageFallback
                  source={{
                    uri: item.Thumbnail,
                    cache: "force-cache",
                  }}
                  imageStyle={{
                    width: "100%",
                    height: "100%",
                    alignSelf: "center",
                    marginBottom: 0,
                    marginTop: -16,
                    flex: 1,
                  }}
                  viewStyle={{
                    width: "100%",
                    height: 120 - 16,
                    alignSelf: "center",
                    borderRadius: 0,
                    marginBottom: 0,
                  }}
                />
              ) : (
                <View
                  style={{
                    justifyContent: "center",
                    alignItems: "center",
                    marginBottom: 16,
                    height: 100 - 16,
                    backgroundColor: "rgba(0,0,0,0.25)",
                    borderRadius: 8,
                  }}>
                  <MaterialCommunityIcons
                    name="image-off"
                    size={24}
                    color="#FFFFFF"
                  />
                </View>
              )
            ) : (
              <View
                style={{
                  width: 100,
                  height: 100 - 16,
                  alignSelf: "center",
                  marginTop: -25,
                  marginBottom: 8,
                }}
              />
            )}
            <Text
              className="text-sm text-primary font-alfredinoSemirounded uppercase -mt-2"
              style={{
                lineHeight: 20, // Adjust based on your font size
                height: 40, // 2 lines * lineHeight
              }}
              numberOfLines={2}>
              {item.Title}
            </Text>

            <View className="flex flex-row justify-between items-center">
              <Text className="text-xs text-primary font-jostMedium">
                {item.Status === "A" ? `RM ${item.BasePrice}` : "Unavailable"}
              </Text>
              <Pressable
                onPress={onItemPress}
                className="rounded-full"
                disabled={item.Status !== "A" || isClosed}>
                <Entypo
                  name="circle-with-plus"
                  size={24}
                  color={color.primary.DEFAULT}
                />
              </Pressable>
            </View>
          </View>
        </Pressable>
      </VisibilitySensor>
    );
  },
);

export default MenuItem;
