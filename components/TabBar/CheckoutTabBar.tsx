import { View, Text, Pressable, Alert, Platform } from "react-native";
import React, { useCallback, useState } from "react";
import { Feather } from "@expo/vector-icons";
import useCartStore from "@/store/cart.store";
import RazorpayCheckout from "react-native-razorpay";
import Constants from "expo-constants";
import useGlobalRequest from "@/context/RequestContext";
import { RAZORPAY } from "@/lib/endpoints";
import { router, useFocusEffect } from "expo-router";
import { useAuthStore } from "@/store/auth.store";
import { generateFirebaseItems, getName } from "@/utils";
import CurlecErrorType from "@/types/Model/Curlec/ErrorType";
import CheckPaymentStatusResponse from "@/types/Model/Curlec/CheckPaymentStatusResponse";
import { usePaymentStore } from "@/store/payment.store";
import useRequest from "@/hooks/useRequest";
import analytics from "@/services/firebase-analytics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFeatureStore } from "@/store/feature.store";
import { useOrderStore } from "@/store/order.store";

const CheckoutTabBar = () => {
  const request = useGlobalRequest();
  const { bottom } = useSafeAreaInsets();
  const requestNoLoading = useRequest();
  const { cart } = useCartStore();
  const { setLoading, setOrderId, orderId, isLoading } = usePaymentStore();

  const { phoneNumber, countryCode, customerInfo, customerId } = useAuthStore();
  const { extra } = Constants.expoConfig;
  const { itemDiscount } = useFeatureStore();
  const { recievingMethod, roomServiceSpotId, roomServiceTime } = useOrderStore();

  const isRoomService = recievingMethod === "RoomService";
  const isOrderReady = !isRoomService || (!!roomServiceSpotId && !!roomServiceTime);

  const [razorpay_key, setRazorpayKey] = useState("");
  const { resetCart } = useCartStore();

  let paymentStatus = false;

  const proceedToPayment = async () => {
    if (!phoneNumber || !countryCode)
      return alert("Something went wrong. Please try again.");
    if (cart.cart.length === 0) return alert("Cart is empty");

    const notes = {
      payment_method: "card/wallet/fpx",
      total: cart.total,
      product_codes: cart.cart.map(item => item.item_code).join(", "),
      product_title: cart.cart.map(item => item.item_title).join(", "),
      cart_items: cart.cart.length,
      quantity: cart.cart.reduce((sum, item) => sum + item.quantity, 0),
    };

    if (Number(cart.total) === 0) {
      notes.payment_method = "Empty";
      const response = await request.post(RAZORPAY.free_order, {
        customer_id: customerId,
        amount: cart.total,
        currency: "MYR",
        customer_name: "+" + countryCode + phoneNumber,
        customer_email: customerInfo?.email ?? "",
        customer_phone: "+" + countryCode + phoneNumber,
        notes,
        ...(isRoomService && {
          room_service_spot_id: roomServiceSpotId,
          room_service_time: roomServiceTime,
        }),
      });

      if (!response.success) {
        return alert(response.errorMessage);
      }

      router.replace("/(order-success)");
      return;
    }

    // if (orderId) {
    //   checkout(orderId);
    //   return;
    // }

    const response = await request.post(RAZORPAY.order, {
      amount: cart.total,
      currency: "MYR",
      customer_name: "+" + countryCode + phoneNumber,
      customer_email: customerInfo?.email ?? "",
      customer_phone: "+" + countryCode + phoneNumber,
      notes,
      ...(isRoomService && {
        room_service_spot_id: roomServiceSpotId,
        room_service_time: roomServiceTime,
      }),
    });

    if (!response.success) {
      return alert(response.errorMessage);
    }

    await checkout(response.data?.data?.id);
  };

  const checkout = async (order_id: string) => {
    if (!Boolean(razorpay_key || extra.razorpay_key))
      return alert("Razorpay key is missing");
    if (!Boolean(order_id)) return alert("Order ID is missing");
    if (!phoneNumber || !countryCode)
      return alert("Something went wrong. Please try again.");
    setOrderId(order_id);

    //log to firebase
    const items = generateFirebaseItems(cart);
    await analytics().logBeginCheckout({
      currency: "RM",
      value: cart?.total,
      items,
    });

    var options = {
      key: razorpay_key || extra.razorpay_key,
      currency: "MYR",
      amount: cart.total,
      name: "Koppiku",
      description: "Payment for your order",
      order_id: order_id,
      prefill: {
        email: customerInfo?.email ?? "",
        contact: "+" + countryCode + phoneNumber,
        name: getName(customerInfo?.first_name, customerInfo?.last_name) ?? "",
      },
      theme: { color: "#486A34" },
    };
    RazorpayCheckout.open(options)
      .then(async data => {
        await checkPaymentStatus(data);
      })
      .catch(async (error: CurlecErrorType) => {
        await checkPaymentStatus({ razorpay_order_id: order_id });
      });
  };

  const checkStatus = (razorpay_order_id: string) =>
    setTimeout(async () => {
      await checkPaymentStatus({
        razorpay_order_id,
      });
    }, 2000);

  const checkPaymentStatus = async ({
    razorpay_order_id,
  }: {
    razorpay_order_id: string;
  }) => {
    if (!Boolean(razorpay_order_id)) return alert("Order ID not found");

    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 3000));

    const response = await requestNoLoading.post<CheckPaymentStatusResponse>(
      RAZORPAY.checkPaymentStatus,
      {
        order_id: razorpay_order_id,
      }
    );

    if (!response.success && response?.data?.message === "Payment not found") {
      setLoading(false);
      clearTimeout(checkStatus(razorpay_order_id));
      return alert(response.errorMessage);
    } else if (!response.success) {
      if (!paymentStatus) {
        checkStatus(razorpay_order_id);
        paymentStatus = true;
      } else {
        setLoading(false);
        clearTimeout(checkStatus(razorpay_order_id));
        return alert(response.errorMessage);
      }
    }

    const data = response.data?.data;

    if (
      !data?.result?.is_fallback &&
      data?.result?.payment_data?.status === "captured" &&
      data?.checkout_processed
    ) {
      //log to firebase
      const items = generateFirebaseItems(cart);
      await analytics().logPurchase({
        currency: "RM",
        value: cart?.total,
        transaction_id: data?.razorpay_payment_id,
        razorpay_payment_id: data?.razorpay_payment_id,
        razorpay_order_id: data?.razorpay_order_id,
        razorpay_signature: data?.razorpay_signature,
        items,
      });

      resetCart();
      setLoading(false);
      setOrderId(null);
      router.replace("/(order-success)");
      return;
    } else if (
      data?.result?.is_fallback &&
      data?.result?.payment_data?.status === "captured" &&
      !data?.checkout_processed
    ) {
      await verfifyPayment({
        razorpay_order_id: data?.razorpay_order_id,
        razorpay_payment_id: data?.razorpay_payment_id,
        razorpay_signature: data?.razorpay_signature,
      });
      return;
    } else if (data?.result?.payment_data?.status === "failed") {
      setLoading(false);
      Alert.alert(
        "Payment Failed",
        "We couldn’t process your payment. Please check your payment details or try a different method."
      );

      itemDiscount
        ? router.replace("/(checkout-new)")
        : router.replace("/(checkout)");
      return;
    } else {
      checkStatus(razorpay_order_id);
    }
  };

  const verfifyPayment = async ({
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  }: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }) => {
    const response = await request.post(RAZORPAY.payments_verify, {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    });

    if (!response.success) {
      setLoading(false);
      return alert(response.errorMessage);
    }

    //log to firebase
    const items = generateFirebaseItems(cart);
    await analytics().logPurchase({
      currency: "RM",
      value: cart?.total,
      transaction_id: razorpay_order_id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      items,
    });
    setLoading(false);
    resetCart();
    router.replace("/(order-success)");
    setOrderId(null);
    return;
  };

  useFocusEffect(
    useCallback(() => {
      if (extra?.razorpay_key) setRazorpayKey(extra.razorpay_key);
    }, [extra])
  );

  return (
    <View
      className="flex flex-row rounded-full bg-primary-200 self-center absolute left-[30px] right-[30px]"
      style={{
        bottom,
      }}>
      <View className="flex flex-row items-center w-full">
        <View className="flex flex-col justify-center mx-8">
          <Text className="text-base font-jostRegular text-primary">Total</Text>
          <Text className="text-xl font-alfredinoSemirounded text-primary">
            RM {+cart.total.toFixed(2)}
          </Text>
        </View>
        <Pressable
          className="flex flex-row items-center justify-center bg-primary rounded-full p-6 flex-1"
          onPress={proceedToPayment}
          disabled={isLoading || !isOrderReady}>
          <View className="flex flex-row items-center">
            <Text className="text-base text-white font-alfredinoSemirounded uppercase">
              PLACE ORDER
            </Text>
            <Feather name="chevron-right" size={24} color="#fff" />
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default CheckoutTabBar;
