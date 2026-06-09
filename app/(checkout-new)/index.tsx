import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TextInput,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  LayoutRectangle,
  ActivityIndicator,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { router, useFocusEffect } from "expo-router";
import Icon from "@/components/Icon";
import useColorPalette from "@/hooks/useColorPalette";
import { useTabsUIStore } from "@/store/tabui.store";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useOrderStore } from "@/store/order.store";
import useCartStore from "@/store/cart.store";
import useCart from "@/hooks/useCart";
import { useOutletStore } from "@/store/outlet.store";
import ImageFallback from "@/components/ImageFallback";
import { useNearestLocationStore } from "@/store/nearest-location.store";
import usePromoCode from "@/hooks/usePromoCode";
import useVoucher from "@/hooks/useVoucher";
import { usePaymentStore } from "@/store/payment.store";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import RoomServiceSheet, { RoomServiceConfirmPayload } from "@/components/RoomServiceSheet";

const CheckoutScreen = () => {
  const color = useColorPalette();
  const { setActiveTabUI } = useTabsUIStore();
  const { isLoading, setLoading, setOrderId } = usePaymentStore();
  const { bottom } = useSafeAreaInsets();
  const {
    recievingMethod,
    setRecievingMethod,
    roomServiceSpotId,
    setRoomServiceSpotId,
    roomServiceTime,
    setRoomServiceTime,
  } = useOrderStore();
  const { nearestLocation } = useNearestLocationStore();
  const { cart } = useCartStore();
  const { get, remove, addFeeItem, removeFeeItem } = useCart();
  const { outlet } = useOutletStore();
  const {
    discountCode,
    setDiscountCode,
    redeemPromoCode,
    isPromoCodeApplied,
    removePromoCode,
    discountDetails,
  } = usePromoCode();
  const { vouchers, getVouchers, activateVoucher } = useVoucher();

  const [layout, setLayout] = useState<LayoutRectangle | null>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  // Room Service local state
  const [sheetOpen, setSheetOpen] = useState(false);
  const [rsSpotName, setRsSpotName] = useState<string | null>(null);
  const [rsTimeLabel, setRsTimeLabel] = useState<string | null>(null);
  const roomServiceAvailable = !!outlet?.room_service?.enabled;
  const isRoomService = recievingMethod === "RoomService";

  const abortRef = React.useRef(new AbortController());
  const isSwitchingRef = React.useRef(false);

  const handleTabSwitch = async (tab: "Pickup" | "RoomService") => {
    if (tab === recievingMethod) return;
    if (isSwitchingRef.current) return;
    isSwitchingRef.current = true;
    try {
      const signal = abortRef.current.signal;
      if (tab === "RoomService") {
        await addFeeItem(signal);
        setRecievingMethod("RoomService");
      } else {
        await removeFeeItem(signal);
        setRecievingMethod("Pickup");
        setRsSpotName(null);
        setRsTimeLabel(null);
      }
    } finally {
      isSwitchingRef.current = false;
    }
  };

  const handleConfirmRoomService = (payload: RoomServiceConfirmPayload) => {
    setRoomServiceSpotId(payload.spotId);
    setRoomServiceTime(payload.time);
    setRsSpotName(payload.spotName);
    setRsTimeLabel(payload.timeLabel);
    setSheetOpen(false);
  };

  const handleKeyboardShow = () => {
    setIsKeyboardVisible(true);
  };

  const handleKeyboardHide = () => {
    setIsKeyboardVisible(false);
  };
  const getCartDiscount = useCallback(
    (cardId: number) => {
      return cart?.item_discount?.data?.find(item => item.cart_id === cardId);
    },
    [cart],
  );

  useEffect(() => {
    const showSubscription = Keyboard.addListener(
      "keyboardDidShow",
      handleKeyboardShow,
    );
    const hideSubscription = Keyboard.addListener(
      "keyboardDidHide",
      handleKeyboardHide,
    );

    return () => {
      showSubscription.remove();
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      const fetchData = async () => {
        await get(controller.signal);
        // await getVouchers(controller.signal);
      };

      fetchData();

      return () => {
        controller.abort();
      };
    }, []),
  );

  if (isLoading) {
    return (
      <View className="flex-1 absolute top-0 left-0 right-0 bottom-0">
        {/* Backdrop */}
        <View className="flex-1 bg-black opacity-60" />
        {/* Backdrop */}

        <View className="absolute top-0 left-0 right-0 bottom-0 justify-center items-center">
          <View className="border border-gray bg-white p-4 rounded-xl w-80">
            <ActivityIndicator size={50} color={color.primary.DEFAULT} />
            <Text className="text-xl text-primary font-jostMedium px-container mt-4 text-center">
              Processing Payment
            </Text>
            <Text className="text-black/50 font-jostMedium w-72 mt-2 text-center">
              Hang tight! We're securely processing your payment. This may take
              a few moments...
            </Text>
          </View>
        </View>
      </View>
    );

    return (
      <View className="flex-1 flex justify-center items-center">
        <ActivityIndicator size={50} color={color.primary.DEFAULT} />
        <Text className="text-xl text-primary font-jostMedium px-container mt-4">
          Processing Payment
        </Text>
        <Text className="text-black/50 font-jostMedium w-72 text-center mt-2">
          Hang tight! We're securely processing your payment. This may take a
          few moments...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView
      className="flex-1 bg-primary-800"
      style={{
        marginBottom: -bottom,
      }}
      edges={["top", "bottom"]}>
      <StatusBar style="auto" />
      <KeyboardAvoidingView
        style={{
          flex: 1,
          backgroundColor: "#fff",
        }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <View
          className="flex flex-row items-center justify-center px-container pt-4 pb-4 bg-primary-800"
          style={
            {
              // shadowColor: "#000",
              // shadowOffset: {
              //   width: 0,
              //   height: 1,
              // },
              // shadowOpacity: 0.22,
              // shadowRadius: 2.22,
              // elevation: 3,
              // paddingTop:
              //   Platform.OS === "ios" ? 65 : (StatusBar.currentHeight as number),
            }
          }>
          <Pressable
            className="flex flex-row items-center bg-primary-700 rounded-full p-2 absolute left-container top-3"
            onPress={() => {
              router.replace("/order");
              setActiveTabUI("cart");
            }}>
            <Icon name="ArrowLeft" size={20} color={color.primary.DEFAULT} />
          </Pressable>

          <View className="w-64  h-8 justify-center">
            <Text
              className="text-base text-primary font-jostMedium text-center"
              numberOfLines={1}
              ellipsizeMode="tail">
              {outlet?.name ||
                nearestLocation?.location?.name ||
                "Location Name"}
            </Text>
          </View>
        </View>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            refreshControl={
              <RefreshControl
                refreshing={false}
                onRefresh={() => get(new AbortController().signal)}
                tintColor={color.primary.DEFAULT}
              />
            }
            contentContainerStyle={{
              flexGrow: 1,
              paddingBottom: isKeyboardVisible
                ? Platform.OS === "android"
                  ? bottom + 280
                  : 0
                : bottom + 100,
            }}
            overScrollMode="never"
            showsVerticalScrollIndicator={false}>
            <View className="flex flex-row mt-6 mx-container">
              <View className="px-6 py-1 bg-primary-500 rounded-full self-start ml-2">
                <Text className="text-primary text-base font-alfredinoSemirounded">
                  {recievingMethod ?? "Pickup"}
                </Text>
              </View>
            </View>

            {roomServiceAvailable && (
              <View style={styles.segmented} className="mx-container">
                <Pressable
                  style={[styles.segTab, !isRoomService && styles.segTabActive]}
                  onPress={() => handleTabSwitch("Pickup")}>
                  <Text
                    style={[
                      styles.segTabText,
                      !isRoomService && styles.segTabTextActive,
                    ]}>
                    Pickup
                  </Text>
                </Pressable>
                <Pressable
                  style={[styles.segTab, isRoomService && styles.segTabActive]}
                  onPress={() => handleTabSwitch("RoomService")}>
                  <Text
                    style={[
                      styles.segTabText,
                      isRoomService && styles.segTabTextActive,
                    ]}>
                    Room Service
                  </Text>
                </Pressable>
              </View>
            )}

            <Pressable
              className="flex flex-row items-center mt-6 mx-container bg-white rounded-xl p-4"
              onPress={() => router.navigate("/(outlet)")}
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
              <View className="flex flex-col justify-center w-[90%]">
                <View className="flex flex-row items-center">
                  <Icon name="MapPin" size={24} color={color.primary[200]} />
                  <Text className="text-sm text-primary font-jostMedium ml-1">
                    {outlet?.name ||
                      nearestLocation?.location?.name ||
                      "Location Name"}
                  </Text>
                </View>
                <Text className="text-xs text-primary font-jostRegular mt-1 ml-1">
                  {outlet?.address ||
                    nearestLocation?.location?.address ||
                    "Location Address"}
                </Text>
              </View>
              <View className="flex flex-row items-center p-2">
                <Icon
                  name="ChevronRight"
                  size={24}
                  color={color.primary.DEFAULT}
                />
              </View>
            </Pressable>

            {!isRoomService && roomServiceAvailable && (
              <Pressable
                style={styles.tryRsBanner}
                className="mx-container"
                onPress={() => handleTabSwitch("RoomService")}>
                <Text style={{ fontSize: 16 }}>🔔</Text>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.tryRsTitle}>Try Room Service</Text>
                  <Text style={styles.tryRsDesc}>
                    Drinks delivered to your spot · +RM 1.00
                  </Text>
                </View>
                <Text style={{ color: "#486A34" }}>→</Text>
              </Pressable>
            )}

            {isRoomService && (
              <View style={styles.rsCard} className="mx-container">
                <View style={styles.rsCardHeader}>
                  <Text style={styles.rsCardTitle}>⏱ ROOM SERVICE DETAILS</Text>
                  <Pressable onPress={() => setSheetOpen(true)}>
                    <Text style={styles.rsCardChange}>✏ Change</Text>
                  </Pressable>
                </View>
                <View style={styles.rsRow}>
                  <Text style={styles.rsRowLabel}>OUTLET</Text>
                  <Text style={styles.rsRowValue}>{outlet?.name}</Text>
                </View>
                <View style={styles.rsRow}>
                  <Text style={styles.rsRowLabel}>DELIVER TO</Text>
                  <Text style={styles.rsRowValue}>
                    {rsSpotName ?? (
                      <Text style={{ color: "#aaa" }}>Select a spot</Text>
                    )}
                  </Text>
                </View>
                <View style={styles.rsRow}>
                  <Text style={styles.rsRowLabel}>DELIVERY TIME</Text>
                  <Text style={styles.rsRowValue}>
                    {rsTimeLabel ?? (
                      <Text style={{ color: "#aaa" }}>Select a time</Text>
                    )}
                  </Text>
                </View>
              </View>
            )}

            <Text className="text-xl text-primary font-jostMedium px-container mt-6">
              Order Summary
            </Text>

            {cart?.cart.length === 0 && (
              <View className="flex flex-col items-center mt-6 mx-container bg-white rounded-xl p-4 flex-1">
                <Text className="text-base text-primary font-jostMedium">
                  Your cart is empty
                </Text>
              </View>
            )}

            {(cart?.cart || []).map(cartItem => (
              <View
                key={cartItem.id}
                onLayout={({ nativeEvent }) => setLayout(nativeEvent.layout)}
                className="flex flex-row items-center mt-10 mx-container bg-white rounded-xl p-4 pl-0 border border-primary">
                <View className="absolute z-10 -top-2 -left-2 bg-white border border-primary rounded-full w-7 h-7 flex justify-center items-center">
                  <Text className="text-base text-primary font-alfredinoSemirounded uppercase">
                    {cartItem?.quantity || 1}
                  </Text>
                </View>
                {Boolean(cartItem?.thumbnail?.image_url) ? (
                  <ImageFallback
                    source={{
                      uri: cartItem?.thumbnail?.image_url,
                      cache: "force-cache",
                    }}
                    imageStyle={{
                      width: "100%",
                      height: "100%",
                      alignSelf: "center",
                      margin: 0,
                    }}
                    viewStyle={{
                      width: 100,
                      height: 100,
                      alignSelf: "center",
                      borderRadius: 0,
                      marginRight: 32,
                      marginBottom: 0,
                      // borderWidth: 1,
                    }}
                    resizeMode="cover"
                  />
                ) : (
                  <View
                    style={{
                      justifyContent: "center",
                      alignItems: "center",
                      width: 80,
                      height: 80,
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

                <View
                  className={`flex flex-col flex-1  ${
                    Boolean(cartItem?.thumbnail?.image_url) ? "-ml-6" : "ml-2"
                  }`}>
                  <Text className="text-base text-primary font-alfredinoSemirounded uppercase">
                    {cartItem.item_title}
                  </Text>
                  <Text className="text-sm text-primary font-jostMedium mt-1">
                    RM {cartItem.total_price}
                  </Text>
                  {Boolean(getCartDiscount(cartItem?.id)?.item_code) &&
                    Boolean(
                      Number(
                        getCartDiscount(cartItem?.id)?.item_discount_amount,
                      ),
                    ) && (
                      <Text className="text-xs text-primary font-jostRegular">
                        {getCartDiscount(cartItem?.id)?.item_discount_code ||
                          null}{" "}
                        (-RM
                        {getCartDiscount(cartItem?.id)?.item_discount_amount})
                      </Text>
                    )}

                  {cartItem.modifiers.length > 0 && (
                    <Text className="text-xs text-primary font-jostRegular mt-1">
                      {cartItem.modifiers
                        .map(modifier => modifier.modifier_title)
                        .join(", ")}
                    </Text>
                  )}
                </View>

                <Pressable
                  className="flex flex-row items-center"
                  onPress={() =>
                    router.navigate({
                      pathname: "/(edit-product)",
                      params: {
                        Id: cartItem.id,
                        ItemCode: cartItem.item_code,
                      },
                    })
                  }>
                  <Text className="text-base text-primary font-alfredinoSemirounded">
                    Edit
                  </Text>
                </Pressable>
              </View>
            ))}

            {Boolean(cart?.has_unavailable_items) && (
              <View
                className="flex flex-colr mt-6 mx-container bg-white rounded-xl p-4"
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
                <Text className="text-sm text-red-500 font-jostMedium mb-1">
                  Unavailable{" "}
                  {cart?.unavailable_items?.length &&
                  cart?.unavailable_items?.length > 1
                    ? "Items"
                    : "Item"}
                </Text>

                <Text className="text-xs text-primary font-jostRegular mb-1 ml-2">
                  {(cart?.unavailable_items || [])
                    .map((item, index) => index + 1 + ". " + item?.item_title)
                    .join("\n")}
                </Text>
              </View>
            )}
            {Boolean(cart?.has_unavailable_items) && (
              <Pressable
                className="mt-4 py-2 rounded-full flex flex-row items-center justify-center mx-container bg-primary"
                onPress={() => remove()}>
                <Text className="text-white text-base font-alfredinoSemirounded uppercase">
                  Reset My Cart
                </Text>
              </Pressable>
            )}

            {Boolean(cart?.cart.length !== 0) && (
              <View className="mt-6">
                <View className="mx-container">
                  <Text className="text-base text-primary font-jostMedium">
                    Vouchers
                  </Text>

                  <Pressable
                    className="mt-4 flex-row justify-between items-center"
                    onPress={() => router.navigate("/item-vouchers")}>
                    <Text className="text-base text-primary font-jostRegular">
                      Item Vouchers
                    </Text>

                    <View className="flex flex-row items-center">
                      {Boolean(cart?.has_item_discount) && (
                        <View className="border border-primary-200 rounded-full px-3 py-1 mr-2">
                          <Text
                            className="text-xs text-primary font-alfredinoSemirounded uppercase"
                            numberOfLines={1}
                            ellipsizeMode="tail">
                            -RM{cart?.item_discount_total ?? 0}
                          </Text>
                        </View>
                      )}

                      <Feather
                        name="chevron-right"
                        size={20}
                        color={color.primary.DEFAULT}
                      />
                    </View>
                  </Pressable>

                  <Pressable
                    className="mt-4 flex-row justify-between items-center"
                    onPress={() => router.navigate("/vouchers")}>
                    <Text className="text-base text-primary font-jostRegular">
                      Platform Vouchers
                    </Text>

                    <View className="flex flex-row items-center w-1/2 justify-end">
                      {(cart?.transaction_discount?.description ||
                        cart?.transaction_discount?.code) && (
                        <View className="border border-primary-200 rounded-full px-3 py-1 mr-2">
                          <Text
                            className="text-xs text-primary font-alfredinoSemirounded uppercase"
                            numberOfLines={1}
                            ellipsizeMode="tail">
                            {cart?.transaction_discount?.description ||
                              cart?.transaction_discount?.code}
                          </Text>
                        </View>
                      )}
                      <Feather
                        name="chevron-right"
                        size={20}
                        color={color.primary.DEFAULT}
                      />
                    </View>
                  </Pressable>
                </View>

                <View className="h-px bg-primary-200 mt-4 mx-container" />

                <View
                  className={`flex flex-colr mt-4 mx-container ${
                    cart?.has_discount ? "bg-white rounded-xl p-4" : ""
                  }`}
                  style={
                    cart?.has_discount
                      ? {
                          shadowColor: "#000",
                          shadowOffset: {
                            width: 0,
                            height: 1,
                          },
                          shadowOpacity: 0.22,
                          shadowRadius: 2.22,
                          elevation: 3,
                        }
                      : {}
                  }>
                  <View className="flex flex-col">
                    <Text className="text-base text-primary font-jostMedium mb-2">
                      Promo Code
                    </Text>
                    {!cart?.has_discount ? (
                      <View className="flex flex-row items-center">
                        <TextInput
                          placeholder="Enter promo code"
                          className="border border-[#E4E4E4] rounded-xl px-3 py-3 text-black flex-2 w-[65%] mr-4"
                          value={discountCode}
                          placeholderTextColor="gray"
                          onChangeText={setDiscountCode}
                        />

                        <Pressable
                          className={`py-2 rounded-full flex flex-row items-center justify-center flex-1 w-[35%] ${
                            discountCode.length === 0
                              ? "bg-primary-200"
                              : "bg-primary"
                          }`}
                          onPress={redeemPromoCode}
                          disabled={discountCode.length === 0}>
                          <Text className="text-white text-base font-alfredinoSemirounded uppercase">
                            APPLY
                          </Text>
                        </Pressable>
                      </View>
                    ) : (
                      <View className="">
                        <Text className="text-base text-primary font-jostBold mb-4">
                          {cart?.transaction_discount?.description ||
                            cart?.transaction_discount?.code ||
                            discountDetails?.data?.discount_desc ||
                            discountDetails?.data?.discount_code}
                        </Text>
                        <Pressable
                          className="py-2 rounded-full flex flex-row items-center justify-center bg-primary"
                          onPress={removePromoCode}>
                          <Text className="text-white text-base font-alfredinoSemirounded uppercase">
                            Remove
                          </Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                </View>
                {/* {(vouchers || []).length > 0 && (
                  <View className="mt-4 flex-1">
                    <Text
                      className="text-base text-primary font-alfredinoSemirounded uppercase ml-container"
                      numberOfLines={2}
                      ellipsizeMode="tail">
                      Vouchers
                    </Text>
                    <FlashList
                      data={vouchers || []}
                      keyExtractor={item => item?.campaignId}
                      snapToInterval={
                        layout?.width ? layout.width + 30 / 2 : undefined
                      }
                      snapToAlignment="start"
                      decelerationRate="fast"
                      pagingEnabled
                      estimatedItemSize={200}
                      showsVerticalScrollIndicator={false}
                      overScrollMode="never"
                      scrollEventThrottle={16}
                      contentContainerStyle={{
                        paddingTop: 8,
                        paddingHorizontal: 30,
                      }}
                      renderItem={({ item, index }) => (
                        <View
                          className="flex-1 p-4 rounded-xl bg-white mb-4"
                          style={{
                            width: layout?.width,
                            shadowColor: "#000",
                            shadowOffset: {
                              width: 0,
                              height: 1,
                            },
                            shadowOpacity: 0.22,
                            shadowRadius: 2.22,
                            elevation: 3,
                          }}>
                          <View className="w-full flex-1">
                            <View className="flex-1">
                              <Text
                                className="text-base text-primary font-jostMedium"
                                numberOfLines={2}
                                ellipsizeMode="tail">
                                {item?.name || ""}
                              </Text>
                              {item?.vouchers > 1 && (
                                <Text
                                  className="text-xs text-primary font-jostRegular"
                                  numberOfLines={4}
                                  ellipsizeMode="tail">
                                  {item?.vouchers || ""} vouchers available
                                </Text>
                              )}
                              <Text
                                className="text-xs text-primary font-jostRegular"
                                numberOfLines={4}
                                ellipsizeMode="tail">
                                {item?.description || ""}
                              </Text>
                            </View>
                            <Pressable
                              onPress={() => activateVoucher(item?.campaignId)}
                              disabled={item?.activated}
                              className={`py-2 w-full rounded-full mt-4 ${
                                item?.activated
                                  ? "bg-primary-200"
                                  : "bg-primary"
                              }`}>
                              <Text className="text-white text-center text-base font-alfredinoSemirounded uppercase">
                                {!item?.activated ? "Use" : "Currently Used"}
                              </Text>
                            </Pressable>
                          </View>
                        </View>
                      )}
                    />
                  </View>
                )} */}
              </View>
            )}
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>

      {outlet?.room_service && (
        <RoomServiceSheet
          visible={sheetOpen}
          spots={outlet.room_service.spots}
          availableHours={outlet.room_service.available_hours}
          onConfirm={handleConfirmRoomService}
          onClose={() => setSheetOpen(false)}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  segmented: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 999,
    padding: 3,
    marginTop: 10,
    borderWidth: 1,
    borderColor: "rgba(72,106,52,0.15)",
  },
  segTab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 6,
    borderRadius: 999,
  },
  segTabActive: {
    backgroundColor: "#486A34",
  },
  segTabText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#486A34",
  },
  segTabTextActive: {
    color: "#fff",
  },
  tryRsBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fdf6ec",
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#c8a86b",
    borderRadius: 12,
    padding: 10,
    marginTop: 10,
  },
  tryRsTitle: {
    fontWeight: "700",
    fontSize: 13,
    color: "#2d4a1e",
  },
  tryRsDesc: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
  },
  rsCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: "#486A34",
    marginTop: 10,
  },
  rsCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  rsCardTitle: {
    fontSize: 10,
    fontWeight: "700",
    color: "#486A34",
    letterSpacing: 0.5,
  },
  rsCardChange: {
    fontSize: 11,
    color: "#486A34",
  },
  rsRow: {
    paddingVertical: 6,
    borderTopWidth: 1,
    borderColor: "#f0f0f0",
  },
  rsRowLabel: {
    fontSize: 9,
    color: "#aaa",
    fontWeight: "600",
  },
  rsRowValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#222",
    marginTop: 2,
  },
});

export default CheckoutScreen;
