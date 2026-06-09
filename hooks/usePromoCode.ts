import useGlobalRequest from "@/context/RequestContext";
import { PROMO_CODE } from "@/lib/endpoints";
import { useAuthStore } from "@/store/auth.store";
import RedeemCodeResponseType from "@/types/Model/Voucher/RedeemCodeResponseType";
import { useState } from "react";
import { Alert } from "react-native";
import useCart from "./useCart";
import { useBoolean } from "./useBoolean";
import RemoveDiscountResponseType from "@/types/Model/Voucher/RemoveDiscountResponseType";
import useVoucher from "./useVoucher";
import { router } from "expo-router";
import { useFeatureStore } from "@/store/feature.store";

const usePromoCode = () => {
  const request = useGlobalRequest();
  const { customerId } = useAuthStore();
  const { get } = useCart();
  const { getVouchers } = useVoucher();
  const { itemDiscount } = useFeatureStore();

  const [discountCode, setDiscountCode] = useState("");
  const [isPromoCodeApplied, promoCodeApplied, promoCodeRemove] =
    useBoolean(false);

  const [discountDetails, setDiscountDetails] =
    useState<RedeemCodeResponseType | null>(null);

  const redeemPromoCode = async () => {
    if (!discountCode) return alert("Please enter a promo code");

    const response = await request.post<RedeemCodeResponseType>(
      PROMO_CODE.redeem,
      {
        customer_id: customerId,
        discount_code: discountCode,
      }
    );

    if (!response?.success) {
      Alert.alert("Error", response?.errorMessage);

      return {
        success: false,
        data: response?.data,
        errorMessage: response?.errorMessage,
      };
    }

    if (itemDiscount) router.replace("/(checkout-new)");
    else router.replace("/(checkout)");

    // Alert.alert("Success", response?.data?.message);

    setDiscountCode("");
    promoCodeApplied();

    setDiscountDetails(response?.data);

    return response.data;
  };

  const removePromoCode = async () => {
    const response = await request.post<RemoveDiscountResponseType>(
      PROMO_CODE.remove,
      {
        customer_id: customerId,
      }
    );

    if (!response?.success) {
      Alert.alert("Error", response?.errorMessage);
      return;
    }
    // await getVouchers();
    // await get();
    // await get();
    if (itemDiscount) router.replace("/(checkout-new)");
    else router.replace("/(checkout)");

    // Alert.alert("Success", response?.data?.message);

    promoCodeRemove();

    setDiscountDetails(null);

    return response.data;
  };

  return {
    discountCode,
    setDiscountCode,
    redeemPromoCode,
    isPromoCodeApplied,
    removePromoCode,
    discountDetails,
  };
};

export default usePromoCode;
