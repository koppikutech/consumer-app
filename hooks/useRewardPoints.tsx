import useLoading from "@/context/LoadingContext";
import useGlobalRequest from "@/context/RequestContext";
import ENDPOINTS from "@/lib/endpoints";
import { useAuthStore } from "@/store/auth.store";
import { useEffect, useState } from "react";
import useRequest from "./useRequest";

const useRewardPoints = () => {
  const request = useRequest();
  const { phoneNumber } = useAuthStore();

  const [rewardPoints, setRewardPoints] = useState(0);
  const [expiredDate, setExpiredDate] = useState<Date | null>(null);

  const getRewardPoints = async (signal?: AbortSignal) => {
    if (!phoneNumber) return;

    const response = await request.get(ENDPOINTS.REWARDS.points(phoneNumber), {
      signal,
    });

    if (response.isCancel) return;
    if (!response.success) {
      return alert(response.errorMessage);
    }

    setRewardPoints(response.data?.data?.cashback_reward_points);
    if (response.data?.data?.expired_date !== "-")
      setExpiredDate(response.data?.data?.expired_date);
  };

  useEffect(() => {
    const controller = new AbortController();

    if (phoneNumber) getRewardPoints(controller.signal);

    return () => {
      controller.abort();
    };
  }, [phoneNumber]);

  return {
    rewardPoints,
    getRewardPoints,
    expiredDate,
  };
};

export default useRewardPoints;
