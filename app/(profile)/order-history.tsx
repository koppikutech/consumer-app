import Icon from "@/components/Icon";
import useLoading from "@/context/LoadingContext";
import useColorPalette from "@/hooks/useColorPalette";
import useOrder from "@/hooks/useOrder";
import { router, useFocusEffect } from "expo-router";
import moment from "moment";
import { useCallback } from "react";
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StatusBar,
  Text,
  View,
} from "react-native";

const OrderHistoryScreen = () => {
  const { isLoading } = useLoading();
  const color = useColorPalette();
  const { getOrderHistory, orderHistories } = useOrder();

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      const { signal } = controller;

      getOrderHistory(signal);

      return () => {
        controller.abort();
      };
    }, [])
  );

  return (
    <View className="flex-1 bg-primary-300">
      <View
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
          className="flex flex-row items-center p-2 absolute top-14 left-4 z-10"
          onPress={() => router.back()}>
          <Icon name="ArrowLeft" size={20} color={color.primary.DEFAULT} />
        </Pressable>
        <Text className="text-base text-primary font-alfredinoSemirounded uppercase flex-1 text-center">
          Order History
        </Text>
      </View>

      <ScrollView
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              const controller = new AbortController();
              const { signal } = controller;

              getOrderHistory(signal);

              return () => {
                controller.abort();
              };
            }}
            colors={[color.primary.DEFAULT]}
            tintColor={color.primary.DEFAULT}
          />
        }>
        <View className="flex-1 flex p-4">
          {!Boolean((orderHistories || [])?.length) && (
            <View className="flex-1 flex justify-center items-center">
              <Text className="text-xl text-white font-alfredinoSemirounded uppercase">
                No order/s found!
              </Text>
            </View>
          )}
          {(orderHistories || []).map(item => (
            <View
              key={item.id}
              className="p-4 bg-white rounded-xl flex flex-row items-center mb-4"
              style={{
                shadowColor: "#000",
                shadowOffset: {
                  width: 0,
                  height: 1,
                },
                shadowOpacity: 0.22,
                shadowRadius: 0.22,
                elevation: 1,
              }}>
              <View className="flex-1 mr-2">
                <Text className="font-jostMedium text-xs text-primary">
                  {item?.order_type_code === "P" ? "Pickup" : "Deliver"} at
                </Text>
                <Text
                  className="font-jostBold text-base text-primary"
                  numberOfLines={2}
                  ellipsizeMode="tail">
                  {item?.loc_name || item?.loc_code || ""}
                </Text>
                <Text className="font-jostRegular text-xs text-primary">
                  {(item?.items || []).length > 1
                    ? `${(item?.items || []).length} items`
                    : "1 item"}
                </Text>
                <Text className="font-jostRegular text-xs text-primary">
                  {moment(item?.created_at).format("LLLL")}
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  router.navigate({
                    pathname: "/(profile)/order-history-details",
                    params: {
                      id: item?.id,
                    },
                  })
                }
                className="bg-primary rounded-full px-6 py-1">
                <Text className="text-sm text-white font-alfredinoSemirounded uppercase">
                  View
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};
export default OrderHistoryScreen;
