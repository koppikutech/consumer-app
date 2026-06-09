import useGlobalRequest from "@/context/RequestContext";
import { REWARDS } from "@/lib/endpoints";
import { useAuthStore } from "@/store/auth.store";
import Reward from "@/types/Model/Reward/RewardType";
import { RequestResponse } from "@/services/Request";
import { useState } from "react";

type RewardsResponse = {
  data: [
    {
      redeem: Reward[];
    },
  ];
};

const useRewards = () => {
  const request = useGlobalRequest();
  const { customerId } = useAuthStore();
  const [rewards, setRewards] = useState<Reward[] | null>(null);

  const getAllRewards = async (
    signal: AbortSignal,
  ): Promise<RequestResponse<RewardsResponse>> => {
    if (!customerId) {
      alert("Something went wrong. Please try again.");
      return {
        success: false,
        data: { data: [{ redeem: [] }] },
        errorMessage: "Customer ID not found",
      };
    }

    const response = await request.get<RewardsResponse>(
      REWARDS.getAll(customerId),
      {
        signal,
      },
    );

    if (response.isCancel) return response;
    if (!response.success) {
      alert(response.errorMessage);
      return response;
    }

    setRewards(response.data?.data[0]?.redeem || []);

    return response;
  };
  return {
    rewards,
    getAllRewards,
  };
};

export default useRewards;
