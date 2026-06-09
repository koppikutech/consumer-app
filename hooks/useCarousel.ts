import useLoading from "@/context/LoadingContext";
import ENDPOINTS from "@/lib/endpoints";
import BannerType from "@/types/Model/Banner/BannerType";
import { useState } from "react";
import useRequest from "./useRequest";

const useCarousel = () => {
  const { loadingOn, loadingOff } = useLoading();
  const request = useRequest(loadingOn, loadingOff);

  const [banners, setBanners] = useState<BannerType[]>([]);

  const getBanners = async (signal: AbortSignal) => {
    const response = await request.get<{
      data: { home_screen_banner: BannerType[] };
    }>(ENDPOINTS.carousel, {
      signal,
    });

    if (response.isCancel) return;
    if (!response.success) return alert(response.errorMessage);

    setBanners(
      (response.data.data?.home_screen_banner || [])?.filter(banner =>
        Boolean(banner?.is_active)
      )
    );
  };

  return { banners, getBanners };
};
export default useCarousel;
