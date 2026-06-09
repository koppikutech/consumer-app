import useLoading from "@/context/LoadingContext";
import ENDPOINTS, { MENUS, ORDER } from "@/lib/endpoints";
import { useAuthStore } from "@/store/auth.store";
import OrderAgainResponse, {
  OrderAgainItem,
} from "@/types/Model/Order/OrderAgainResponseType";
import OrderType from "@/types/Model/Order/OrderType";
import { Href, router } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import useRequest from "./useRequest";
import analytics from "@/services/firebase-analytics";
import { useOutletStore } from "@/store/outlet.store";
import { NearLocationResponseType } from "@/types/Response/NearestLocationResponseType";

const useOrder = () => {
  const { loadingOn, loadingOff } = useLoading();
  const request = useRequest(loadingOn, loadingOff);
  const { customerId } = useAuthStore();
  const { setOutlet, outlet, setIsClosed } = useOutletStore();

  const [orderAgainRes, setOrderAgainRes] = useState<OrderAgainResponse | null>(
    null
  );
  const [orderAgainData, setOrderAgain] = useState<OrderAgainItem[]>([]);
  const [orderHistories, setOrderHistories] = useState<OrderType[] | null>(
    null
  );
  const [orderHistory, setOrderHistory] = useState<OrderType | null>(null);

  const orderAgain = async (signal: AbortSignal) => {
    if (!Boolean(customerId)) return;

    const response = await request.post<{ data: OrderAgainResponse }>(
      ENDPOINTS.orderAgain,
      {
        customer_id: customerId,
      },
      { signal }
    );

    if (response.isCancel) return;
    if (!response.success) return alert(response.errorMessage);

    setOrderAgain(response.data?.data?.items || []);
    setOrderAgainRes(response.data?.data);

    return response.data;
  };

  const reOrderAgain = async (
    orderId?: number,
    signal?: AbortSignal,
    redirectTo?: Href
  ) => {
    if (!Boolean(customerId) || !Boolean(orderId)) return;

    const response = await request.post<{ data: OrderAgainResponse }>(
      ORDER.reOrderAgain,
      {
        customer_id: customerId,
        order_id: orderId,
      },
      { signal }
    );

    if (response.isCancel) return;
    if (!response.success) return alert(response.errorMessage);

    if ((response.data?.data?.success_items || []).length > 0) {
      if (
        (response.data?.data?.success_items || []).some(
          item => item.status !== 200 && !item.hasOwnProperty("cart")
        )
      ) {
        return Alert.alert(
          "Something went wrong",
          (response.data?.data?.success_items || [])
            ?.map(item => item?.message)
            .join("\n")
        );
      }
    }

    let locResponse;

    if (Boolean(outlet) && Boolean(outlet?.code)) {
      locResponse = await request.get<NearLocationResponseType>(
        MENUS.getMenus(outlet?.code || "HQ") + `?customer_id=${customerId}`,
        {
          signal,
        }
      );
    } else {
      locResponse = await request.post<NearLocationResponseType>(
        MENUS.getNearLocationMenus,
        {
          customer_id: customerId,
        },
        {
          signal,
        }
      );
    }

    if (!locResponse.success) {
      return alert(locResponse.errorMessage);
    }

    setOutlet(locResponse.data.outlet || locResponse.data?.location);
    setIsClosed(locResponse.data?.location.service_hours.Status === "Closed");

    if (redirectTo) {
      router.replace(redirectTo);
    }

    return response.data;
  };

  const getOrderHistory = async (signal?: AbortSignal) => {
    const response = await request.post<{ data: OrderType[] }>(
      ORDER.history,
      {
        customer_id: customerId,
      },
      { signal }
    );

    if (response.isCancel) return;
    if (!response.success) return alert(response.errorMessage);

    setOrderHistories(response.data?.data || []);

    //log to firebase
    await analytics().logScreenView({
      screen_class: "Order History Screen",
      screen_name: "Order History Screen",
    });

    return response.data;
  };

  const getOrderDetail = async (orderId: number, signal?: AbortSignal) => {
    if (!Boolean(orderId)) return alert("Order not found. Please try again");

    const response = await request.post<{ data: OrderType }>(
      ORDER.details,
      {
        customer_id: customerId,
        order_id: orderId,
      },
      { signal }
    );

    if (response.isCancel) return;
    if (!response.success) return alert(response.errorMessage);

    setOrderHistory(response.data?.data || null);

    //log to firebase
    await analytics().logScreenView({
      screen_class: "Order History Details Screen",
      screen_name: "Order History Details Screen",
    });

    return response.data;
  };

  return {
    orderAgainData,
    orderAgain,
    orderAgainRes,
    reOrderAgain,
    getOrderDetail,
    getOrderHistory,
    orderHistories,
    orderHistory,
  };
};

export default useOrder;
