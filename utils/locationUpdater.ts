import * as Location from "expo-location";
import analytics from "@/services/firebase-analytics";
import { CUSTOMER } from "@/lib/endpoints";
import { CustomerInfo } from "@/store/auth.store";
import Request from "@/services/Request";

export default async function updateCustomerLocationService({
  customerId,
  customerInfo,
  request,
  setLocation,
}: {
  customerId: number;
  customerInfo: CustomerInfo;
  request: Request; // pass your request instance
  setLocation: (coords: { longitude: number; latitude: number }) => void;
}) {
  if (!customerId) return;
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") return;

  const locationResponse = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Highest,
  });

  if (!locationResponse?.coords) return;

  setLocation({
    longitude: locationResponse.coords.longitude,
    latitude: locationResponse.coords.latitude,
  });

  const response = await request.post(CUSTOMER.updateCustomerLocation, {
    id: customerId,
    longitude: locationResponse.coords.longitude,
    latitude: locationResponse.coords.latitude,
  });

  if (!response.success) {
    console.warn("Failed to update location:", response.errorMessage);
    return;
  }

  console.log("Success updating of customer coordinates");

  await analytics().setUserProperty(
    `User ID ${customerInfo?.id} coordinates`,
    `Longitude: ${locationResponse.coords.longitude}, Latitude: ${locationResponse.coords.latitude}`
  );
}
