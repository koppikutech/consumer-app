import messaging from "@react-native-firebase/messaging";
import { Platform } from "react-native";

// Request permission
export async function requestUserPermission() {
  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  if (enabled) {
    console.log("Authorization status:", authStatus);
  }

  if (Platform.OS === "ios") {
    await messaging().registerDeviceForRemoteMessages();
  }
}

// Get FCM token
export async function getFCMToken() {
  try {
    const token = await messaging().getToken();
    console.log("FCM Token:", token);
    return token;
  } catch (error) {
    console.error("Getting fcm token error:", error);
  }
}

// Listen for foreground messages
export function onMessageListener() {
  return messaging().onMessage(async remoteMessage => {
    console.log("A new FCM message arrived!", remoteMessage);
    alert(JSON.stringify(remoteMessage));
  });
}
