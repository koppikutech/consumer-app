import * as BackgroundTask from "expo-background-task";
import * as TaskManager from "expo-task-manager";
import { useAuthStore } from "@/store/auth.store";
import updateCustomerLocationService from "@/utils/locationUpdater";
import useRequest from "@/hooks/useRequest";

const UPDATE_CUSTOMER_COORDINATES = "update-customer-coords-task";

TaskManager.defineTask(UPDATE_CUSTOMER_COORDINATES, async () => {
  try {
    const now = Date.now();
    console.log(`Got background task call at: ${new Date(now).toISOString()}`);

    const { customerId, customerInfo, setLocation } = useAuthStore.getState();
    if (!customerId) throw "No customer ID found!";
    const request = useRequest();

    await updateCustomerLocationService({
      customerId,
      customerInfo: customerInfo!,
      setLocation,
      request,
    });

    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (error) {
    console.error("Failed to execute the background task:", error);
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

// Register the background task
export async function registerBackgroundTask() {
  const isRegistered = await TaskManager.isTaskRegisteredAsync(
    UPDATE_CUSTOMER_COORDINATES
  );
  if (!isRegistered) {
    await BackgroundTask.registerTaskAsync(UPDATE_CUSTOMER_COORDINATES, {
      minimumInterval: 15 * 60, // 15 minutes minimum
    });
    console.log("Background task registered!");
  }
}

// Unregister the background task
export async function unregisterBackgroundTask() {
  await BackgroundTask.unregisterTaskAsync(UPDATE_CUSTOMER_COORDINATES);
  console.log("Background task unregistered!");
}
