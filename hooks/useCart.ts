import { CART } from "@/lib/endpoints";
import { useAuthStore } from "@/store/auth.store";
import useCartStore from "@/store/cart.store";
import {
  AddCartType,
  CartDetailsType,
  RemoveCartItemType,
  RemoveCartType,
  UpdateCartQuantityType,
} from "@/types/Model/Cart";
import { Alert } from "react-native";
import { useGlobalSearchParams, useSegments } from "expo-router";
import useRequest from "./useRequest";
import useLoading from "@/context/LoadingContext";
import analytics from "@/services/firebase-analytics";
import { generateFirebaseItem } from "@/utils";
import {
  ROOM_SERVICE_FEE_BASE_PRICE,
  ROOM_SERVICE_FEE_ITEM_CODE,
  ROOM_SERVICE_FEE_ITEM_TITLE,
} from "@/constant/roomService";

// Module-level lock to prevent concurrent double-add of the fee item
let addFeeItemInFlight = false;

const useCart = () => {
  const segments: string[] = useSegments();
  const { loadingOn, loadingOff } = useLoading();
  const request = useRequest(loadingOn, loadingOff);
  const { customerId } = useAuthStore();
  const {
    setCart,
    resetCart,
    cartPayload,
    cart,
    addCart,
    updateCartItem,
    recalculateTotals,
  } = useCartStore();
  const { rewardId } = useGlobalSearchParams();

  const get = async (signal?: AbortSignal) => {
    if (!Boolean(customerId)) return;
    const response = await request.get<CartDetailsType>(
      CART.details + `?user_id=${customerId}`,
      {
        signal,
      },
    );

    if (response.isCancel) return;
    if (!response.success) {
      resetCart();
      return Alert.alert("Get Cart", response.errorMessage);
    }

    if (
      (!segments.includes("order") &&
        segments.includes("(checkout)") &&
        response.data.has_unavailable_items) ??
      false
    ) {
      Alert.alert(
        "The following items are not available in the selected outlet.",
        cart?.unavailable_items.map(item => item.item_title).join("\n"),
      );
    }

    setCart(response.data);
    return response.data;
  };

  const add = async (signal: AbortSignal) => {
    const isProductWithReward = segments.includes("(product-with-rewards)");

    const response = await request.post<AddCartType>(
      CART.add,
      {
        ...cartPayload,
        ...(isProductWithReward && {
          item_type: "redeem",
          redeem_id: rewardId,
        }),
      },
      {
        signal,
      },
    );

    if (response.isCancel) return;
    if (!response.success) {
      return Alert.alert("Add Cart", response.errorMessage);
    }

    //log to firebase
    const items = generateFirebaseItem(cartPayload);
    await analytics().logAddToCart({
      currency: "RM",
      value: cart?.total,
      items: [items],
    });

    // const updatedCart = await get(signal);
    // if (!updatedCart) return;
    addCart(response?.data?.cart);
    recalculateTotals();
    return response.data;
  };

  const removeItem = async (signal: AbortSignal, cartId: number) => {
    const response = await request.delete<RemoveCartItemType>(
      CART.removeItem(cartId),
      {
        signal,
      },
    );

    if (response.isCancel) return;
    if (!response.success)
      return Alert.alert("Remove Item", response.errorMessage);

    //log to firebase
    const cartFind = cart?.cart.find(cart => cart?.id === cartId);
    const items = generateFirebaseItem(cartFind);
    await analytics().logRemoveFromCart({
      currency: "RM",
      value: cart?.total,
      items: [items],
    });

    // const updatedCart = await get(signal);
    // if (!updatedCart) return;
    // setCart(updatedCart);
    recalculateTotals();
    return response.data;
  };

  const updateQuantity = async (signal: AbortSignal, cartId: number) => {
    if (!cartId) return alert("Something went wrong. Please try again.");

    const response = await request.patch<UpdateCartQuantityType>(
      CART.updateQuantity(cartId),
      {
        quantity: cartPayload.quantity,
      },
      {
        signal,
      },
    );

    if (response.isCancel) return;
    if (!response.success)
      return Alert.alert("Update Quantity", response.errorMessage);

    // const updatedCart = await get(signal);
    // if (!updatedCart) return;
    // setCart(updatedCart);
    updateCartItem(cartId, response?.data?.cart);
    recalculateTotals();
    return response.data;
  };

  const remove = async (signal?: AbortSignal) => {
    const response = await request.delete<RemoveCartType>(
      CART.remove + `?user_id=${customerId}`,
      {
        signal,
      },
    );

    if (response.isCancel) return;
    if (!response.success)
      return Alert.alert("Remove Cart", response.errorMessage);
    resetCart();
    return response.data;
  };

  const getItemOnCart = (itemCode: string) => {
    return (cart?.cart || []).find(cartItem => cartItem.item_code === itemCode);
  };

  const updateModifier = async (signal: AbortSignal, cartId: number) => {
    if (!cartId) return Alert.alert("Update Modifier", "No cart id found.");

    const formattedModifier = (cartPayload.modifiers || []).map(modifier => ({
      modifier_group_code: modifier.group_code,
      modifier_group_title: modifier.group_title,
      modifier_code: modifier.code,
      modifier_title: modifier.title,
      ...modifier,
    }));

    const response = await request.put<UpdateCartQuantityType>(
      CART.updateModifier(cartId),
      {
        modifiers: formattedModifier,
      },
      {
        signal,
      },
    );

    if (response.isCancel) return;
    if (!response.success)
      return Alert.alert("Update Modifier", response.errorMessage);

    // const updatedCart = await get(signal);
    // if (!updatedCart) return;
    // setCart(updatedCart);
    updateCartItem(cartId, response?.data?.cart);
    recalculateTotals();
    return response.data;
  };

  const addFeeItem = async (signal: AbortSignal) => {
    if (!customerId) return;
    if (addFeeItemInFlight) return;
    const existing = getItemOnCart(ROOM_SERVICE_FEE_ITEM_CODE);
    if (existing) return existing;

    addFeeItemInFlight = true;
    try {
      const response = await request.post<AddCartType>(
        CART.add,
        {
          user_id: customerId,
          item_code: ROOM_SERVICE_FEE_ITEM_CODE,
          item_title: ROOM_SERVICE_FEE_ITEM_TITLE,
          transaction_discount: "0",
          transaction_discount_amount: "0",
          item_discount: "0",
          item_discount_amount: "0",
          quantity: 1,
          base_price: ROOM_SERVICE_FEE_BASE_PRICE,
          modifiers: [],
        },
        { signal },
      );

      if (response.isCancel) return;
      if (!response.success) return Alert.alert("Room Service", response.errorMessage ?? "Failed to add room service fee");

      addCart(response?.data?.cart);
      recalculateTotals();
      await get(signal); // hydrate full cart shape
      return response.data;
    } finally {
      addFeeItemInFlight = false;
    }
  };

  const removeFeeItem = async (signal: AbortSignal) => {
    if (!customerId) return;

    const existing = getItemOnCart(ROOM_SERVICE_FEE_ITEM_CODE);
    if (!existing) return;

    return await removeItem(signal, existing.id);
  };

  return {
    get,
    add,
    removeItem,
    updateQuantity,
    remove,
    getItemOnCart,
    updateModifier,
    addFeeItem,
    removeFeeItem,
  };
};
export default useCart;
