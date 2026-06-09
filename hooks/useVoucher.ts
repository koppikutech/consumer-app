import useGlobalRequest from "@/context/RequestContext";
import { PROMO_CODE, VOUCHER } from "@/lib/endpoints";
import { useAuthStore } from "@/store/auth.store";
import VoucherType from "@/types/Model/Voucher/VoucherType";
import { useState } from "react";
import useCart from "./useCart";
import useCartStore from "@/store/cart.store";
import {
  AppliedItemVoucherPayload,
  ItemVoucherPayload,
  ItemVoucherResponse,
  PlatformVoucherPayload,
} from "@/types/Model/Voucher/ItemVoucher";
import { Alert } from "react-native";
import { router } from "expo-router";
import analytics from "@/services/firebase-analytics";
import { useFeatureStore } from "@/store/feature.store";
import useLoading from "@/context/LoadingContext";
import useRequest from "./useRequest";
import { generateUUID } from "@/utils";

const useVoucher = () => {
  const { customerId } = useAuthStore();
  const request = useRequest();
  const { get } = useCart();
  const { cart } = useCartStore();
  const { itemDiscount } = useFeatureStore();
  const { loadingOn, loadingOff } = useLoading();

  //states
  const [isAvailableItemVoucher, setIsAvailableItemVoucher] =
    useState<boolean>(false);
  const [vouchers, setVouchers] = useState<VoucherType[]>([]);
  const [itemVouchers, setItemVouchers] = useState<ItemVoucherResponse[]>([]);

  //item voucher
  const [appliedItemVouchers, setAppliedItemVouchers] = useState<
    AppliedItemVoucherPayload[]
  >([]);
  const [voucherActions, setVoucherActions] = useState<ItemVoucherPayload[]>(
    []
  );

  //transactional voucher
  const [appliedTransVouchers, setAppliedTransVouchers] = useState<string>("");
  const [platformVouchersSelected, setPlatformVoucherSelected] =
    useState<string>("");
  const [platformVouchersUnselected, setPlatformVoucherUnselected] =
    useState<string>("");

  const getVouchers = async (signal?: AbortSignal) => {
    if (!Boolean(customerId)) return;

    //log to firebase
    await analytics().logScreenView({
      screen_class: "Platform Voucher Screen",
      screen_name: "Platform Voucher Screen",
    });

    const response = await request.get<{ data: VoucherType[] }>(
      VOUCHER.getVouchers(customerId as number),
      {
        signal,
      }
    );

    if (response.isCancel) return;
    if (!response.success)
      return Alert.alert("Get Vouchers", response.errorMessage);

    setVouchers(response?.data?.data);
    const cartResult = await get();
    setAppliedTransVouchers(cartResult?.transaction_discount?.code!);
    setPlatformVoucherSelected(cartResult?.transaction_discount?.code ?? "");

    return response.data?.data;
  };

  const activateVoucher = async (campaignId: string) => {
    if (cart?.has_discount)
      return Alert.alert(
        "Activate Voucher",
        "You already have a discount applied."
      );
    if (!Boolean(customerId)) return;
    if (!Boolean(campaignId))
      return Alert.alert(
        "Activate Voucher",
        "Campaign ID not found. Please try again."
      );

    const response = await request.post(VOUCHER.activate, {
      customer_id: customerId,
      id: campaignId,
    });

    if (!response.success)
      return Alert.alert("Activate Voucher", response.errorMessage);

    await getVouchers();
    await get();
    await get();
    itemDiscount
      ? router.replace("/(checkout-new)")
      : router.replace("/(checkout)");
  };

  const getItemVouchers = async (signal?: AbortSignal) => {
    if (!Boolean(customerId)) return;

    //log to firebase
    await analytics().logScreenView({
      screen_class: "Item Voucher Screen",
      screen_name: "Item Voucher Screen",
    });

    const response = await request.get<ItemVoucherResponse[]>(
      VOUCHER.itemVoucherLists(customerId as number, "I"),
      {
        signal,
      }
    );

    if (response.isCancel) return;
    if (!response.success)
      return Alert.alert("Get Item Vouchers", response.errorMessage);

    const data = response.data;

    const result = [];

    for (let i = 0; i < data.length; i++) {
      const id = generateUUID();

      result.push({
        uuid: id,
        product: data[i].product,
        vouchers: data[i].vouchers.map(v => ({ ...v })),
      });
    }

    setItemVouchers(result);

    const hasAnyItemVoucher = data?.some(
      item => Array.isArray(item.vouchers) && item?.vouchers?.length > 0
    );

    setIsAvailableItemVoucher(hasAnyItemVoucher);

    const currentAppliedItemVouchers = cart?.item_discount?.data.map(
      (item, i) => ({
        uuid: generateUUID(),
        discount_code: item?.item_discount_code,
        cart_item_id: item?.cart_id,
        cart_item_code: item?.item_code,
        voucher_line_id:
          data[
            data?.findIndex(dataItem => dataItem?.product?.id === item?.cart_id)
          ]?.vouchers?.find(itemV => itemV?.code === item?.item_discount_code)
            ?.line_id ?? 0,
        product_line_id:
          data[
            data?.findIndex(dataItem => dataItem?.product?.id === item?.cart_id)
          ]?.product?.line_id ?? 0,
        get_cart_type: "apply" as "apply",
      })
    );

    setAppliedItemVouchers(currentAppliedItemVouchers);
  };

  const redeemItemVoucher = async (voucherCode: string, cartItemId: number) => {
    if (!Boolean(customerId)) return;
    const response = await request.post(VOUCHER.redeemItemVoucher, {
      customer_id: customerId,
      discount_code: voucherCode,
      cart_item_id: cartItemId,
    });

    if (!response.success)
      return Alert.alert("Redeem Item Voucher", response.errorMessage);

    await getItemVouchers();
    await get();
  };

  const removeItemVoucher = async (cartItemId: number) => {
    if (!Boolean(customerId)) return;
    const response = await request.post(VOUCHER.removeItemVoucher, {
      customer_id: customerId,
      cart_item_id: cartItemId,
    });

    if (!response.success)
      return Alert.alert("Remove Item Voucher", response.errorMessage);

    await getItemVouchers();
    await get();
  };

  const toggleItemInList = <T extends AppliedItemVoucherPayload>(
    list: T[],
    item: T
  ): T[] => {
    const exists = list.some(
      i =>
        i.voucher_line_id === item.voucher_line_id &&
        i.product_line_id === item.product_line_id &&
        i.cart_item_code === item.cart_item_code &&
        i.cart_item_id === item.cart_item_id
    );
    return exists
      ? list.filter(i => i.voucher_line_id !== item.voucher_line_id)
      : [...list, item];
  };

  const onSelectItemVoucher = (item: ItemVoucherPayload) => {
    const isSelected = item?.type === "apply";

    setAppliedItemVouchers(prev => toggleItemInList(prev, item));

    setVoucherActions(prev => {
      const existingIndex = prev.findIndex(
        p =>
          p.voucher_line_id === item.voucher_line_id &&
          p.product_line_id === item.product_line_id &&
          p.cart_item_code === item.cart_item_code &&
          p.cart_item_id === item.cart_item_id &&
          p.type &&
          item.type
      );

      if (existingIndex !== -1) {
        const updated = [...prev];
        updated[existingIndex].type = isSelected ? "apply" : "remove";
        updated[existingIndex].discount_code = item.discount_code;
        return updated;
      } else {
        return [
          ...prev,
          {
            ...item,
            type: isSelected ? "apply" : "remove",
          },
        ];
      }
    });
  };

  /**
   * Handle proceed btn in item voucher
   */
  type VoucherAction = "apply" | "remove";
  const postVoucher = async (action: VoucherAction, payload: any) => {
    const endpoint =
      action === "apply"
        ? VOUCHER.redeemItemVoucher
        : VOUCHER.removeItemVoucher;

    return request.post(endpoint, {
      ...payload,
      customer_id: customerId,
    });
  };

  const handleBatchRequest = async (
    action: VoucherAction,
    payloads: any[]
  ): Promise<{ payload: any; success: boolean }[]> => {
    return Promise.all(
      payloads.map(async payload => {
        try {
          const res = await postVoucher(action, payload);
          return { payload, success: res.success };
        } catch (error) {
          console.error(`Error during ${action} for`, payload, error);
          return { payload, success: false };
        }
      })
    );
  };

  const onItemVoucherProceed = async () => {
    try {
      loadingOn();
      const applyPayloads = voucherActions.filter(
        item => item.type === "apply"
      );
      const removePayloads = voucherActions.filter(
        item => item.type === "remove"
      );

      // console.log("voucherActions", voucherActions);
      // console.log("Apply", applyPayloads);
      // console.log("Remove", removePayloads);
      // return;

      if (removePayloads.length) {
        await handleBatchRequest("remove", removePayloads);
      }

      if (applyPayloads.length) {
        await handleBatchRequest("apply", applyPayloads);
      }

      setVoucherActions([]);
    } catch (error) {
      console.error("Error in onItemVoucherProceed:", error);
    } finally {
      router.back();
      loadingOff();
    }
  };

  const onSelectPlatformVoucher = (platformVoucher: PlatformVoucherPayload) => {
    const remove = platformVoucher?.type === "remove";

    const exists = appliedTransVouchers === platformVoucher?.discount_code;

    setAppliedTransVouchers(exists ? "" : platformVoucher?.discount_code);

    if (remove) {
      const unselectedExits =
        platformVouchersUnselected === platformVoucher?.discount_code;
      setPlatformVoucherUnselected(
        unselectedExits ? "" : platformVoucher?.campaignId
      );
      return;
    }

    const selectedExits =
      platformVouchersSelected === platformVoucher?.discount_code;

    setPlatformVoucherSelected(
      selectedExits ? "" : platformVoucher?.campaignId
    );
  };

  const onPlatformVoucherProceed = async () => {
    if (!(platformVouchersUnselected || platformVouchersSelected))
      return router.back();

    const response = await request.post(VOUCHER.activate, {
      customer_id: customerId,
      id: platformVouchersUnselected || platformVouchersSelected,
    });

    if (!response?.success) {
      Alert.alert("Error", response?.errorMessage);
      return;
    }

    router.back();

    return response.data;
  };

  return {
    getVouchers,
    vouchers,
    activateVoucher,
    getItemVouchers,
    itemVouchers,
    redeemItemVoucher,
    removeItemVoucher,
    onSelectItemVoucher,
    onItemVoucherProceed,
    appliedItemVouchers,
    appliedTransVouchers,
    onSelectPlatformVoucher,
    onPlatformVoucherProceed,
    isAvailableItemVoucher,
    voucherActions,
  };
};

export default useVoucher;
