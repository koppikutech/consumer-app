import messaging from "@react-native-firebase/messaging";
import { PermissionsAndroid } from "react-native";

async function requestUserPermission() {
  // Request permission for iOS
  const authStatus = await messaging().requestPermission();
  const enabledIOS =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  // Request permission for Android
  const enabledAndroid = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
  );

  // Check if permission is granted
  if (enabledIOS || enabledAndroid) {
    console.log("IOS Permission:", enabledIOS);
    console.log("Android Permission:", enabledAndroid);
    console.log("Authorization status:", authStatus);

    return {
      enabled: enabledIOS || enabledAndroid,
      authStatus: authStatus,
      enabledIOS: enabledIOS,
      enabledAndroid: enabledAndroid,
    };
  } else {
    console.log("Permission not granted");
    return {
      enabled: false,
      authStatus: authStatus,
      enabledIOS: enabledIOS,
      enabledAndroid: enabledAndroid,
    };
  }
}
