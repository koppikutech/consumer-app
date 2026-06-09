import { createContext, useEffect } from "react";
import messaging from "@react-native-firebase/messaging";
import * as Notifications from "expo-notifications";
import {
  getFCMToken,
  requestUserPermission,
} from "@/services/firebase-messaging";
import { handleNotificationClick } from "@/utils/notifications";
import { Platform } from "react-native";

type NotificationContextType = {};
export const NotificationContext =
  createContext<NotificationContextType | null>(null);

export const NotificationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  useEffect(() => {
    requestUserPermission();
    getFCMToken();

    // Foreground messages
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: remoteMessage.notification?.title ?? "Notification",
          body: remoteMessage.notification?.body ?? "",
          data: remoteMessage.data,
        },
        trigger: null,
      });
    });

    // Expo notification taps
    Notifications.addNotificationResponseReceivedListener(response => {
      const data = response.notification.request.content.data;
      handleNotificationClick(data);
    });

    return () => {
      unsubscribeForeground();
    };
  }, []);

  useEffect(() => {
    // Handle app opened via notification (even if closed)
    Notifications.getLastNotificationResponseAsync().then(response => {
      console.log("Response", response);
      if (response) {
        if (Platform.OS === "ios") {
          const data = (response.notification.request.trigger?.payload ??
            {}) as object;
          setTimeout(() => {
            handleNotificationClick(data);
          }, 750);
        } else {
          const data = (response.notification.request.content.data ??
            {}) as object;

          setTimeout(() => {
            handleNotificationClick(data);
          }, 750);
        }
      }
    });
  }, []);

  return (
    <NotificationContext.Provider value={{}}>
      {children}
    </NotificationContext.Provider>
  );
};
