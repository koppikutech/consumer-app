import useGlobalRequest from "@/context/RequestContext";
import { OUTLET } from "@/lib/endpoints";
import analytics from "@/services/firebase-analytics";
import { useAuthStore } from "@/store/auth.store";
import OutletType from "@/types/Model/Outlet/OutletType";
import StateOutletType from "@/types/Model/Outlet/StateOutletType";
import { useState } from "react";

const useOutlet = () => {
  const request = useGlobalRequest();
  const [states, setStates] = useState<{ code: string; name: string }[] | null>(
    null
  );
  const [stateOutlets, setStateOutlets] = useState<OutletType[] | null>(null);
  const { customerId } = useAuthStore();

  const getStates = async (signal: AbortSignal) => {
    const response = await request.get<Record<string, string>>(
      OUTLET.getStates,
      { signal }
    );

    if (response.isCancel) return;
    if (!response.success) return alert(response.errorMessage);

    const formattedArray = Object.entries(response.data).map(
      ([code, name]) => ({
        code,
        name,
      })
    );

    setStates(formattedArray || []);

    //log to firebase
    await analytics().logScreenView({
      screen_class: "State Screen",
      screen_name: "State Screen",
    });

    return response.data;
  };

  const getOutletsByState = async (stateCode: string, signal: AbortSignal) => {
    if (!stateCode) return;

    const response = await request.post<StateOutletType>(
      OUTLET.getOutletsByState(stateCode),
      {
        customer_id: customerId,
      },
      { signal }
    );

    if (response.isCancel) return;
    if (!response.success) return alert(response.errorMessage);

    setStateOutlets(response.data.locations || []);

    //log to firebase
    await analytics().logScreenView({
      screen_class: "Outlet by State Screen",
      screen_name: "Outlet by State Screen",
    });

    return response.data;
  };

  return {
    states,
    getStates,
    stateOutlets,
    getOutletsByState,
  };
};

export default useOutlet;
