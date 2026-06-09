import React, { useCallback, useEffect, useRef } from "react";
import {
  AppState,
  AppStateStatus,
  BackHandler,
  Modal,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { router, useSegments } from "expo-router";
import { useTabsStore } from "@/store/tabs.store";
import useCart from "@/hooks/useCart";
import { useOutletStore } from "@/store/outlet.store";
import { useAppStore } from "@/store/app.store";
import { usePaymentStore } from "@/store/payment.store";
import CustomButton from "./CustomButton";

// Configuration constants
const SESSION_CONFIG = {
  TIMEOUT: 3 * 60 * 1000, // 3 minutes
  DEBOUNCE_DELAY: 100, // Debounce user interactions
} as const;

interface SessionWrapperProps {
  children: React.ReactNode;
  sessionTimeout?: number;
  onSessionExpired?: () => void;
}

interface ServiceHours {
  Open?: string;
  Close?: string;
}

/**
 * SessionWrapper component that manages user session timeout and app state transitions.
 * Handles automatic logout after inactivity and validates business hours.
 */
export default function SessionWrapper({
  children,
  sessionTimeout = SESSION_CONFIG.TIMEOUT,
  onSessionExpired,
}: SessionWrapperProps) {
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const appStateRef = useRef(AppState.currentState);
  const isActiveRef = useRef(true);

  // Store hooks
  const segments: string[] = useSegments();
  const { isLoading: isPaymentLoading } = usePaymentStore();
  const { setActiveTab } = useTabsStore();
  const { remove: clearCart } = useCart();
  const { outlet } = useOutletStore();
  const { setLastUsed, lastUsed: rawLastUsed } = useAppStore();
  const { height } = useWindowDimensions();

  /**
   * Clears the current session timeout
   */
  const clearSessionTimeout = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  /**
   * Handles session expiration by resetting app state
   */
  const handleSessionExpired = useCallback(async () => {
    try {
      // If there's a payment processing early return it
      if (isPaymentLoading) return;

      //If the current screen is not in home then return back to home
      if (!segments.includes("home")) {
        setActiveTab("home");
        router.replace("/home");
      }
      isActiveRef.current = false;
      setLastUsed(new Date());
      await clearCart();
      onSessionExpired?.();
    } catch (error) {
      console.error("Error handling session expiration:", error);
    }
  }, [setActiveTab, setLastUsed, clearCart, onSessionExpired]);

  /**
   * Resets the session timeout timer
   */
  const resetSessionTimer = useCallback(() => {
    if (!isActiveRef.current) return;

    clearSessionTimeout();
    timeoutRef.current = setTimeout(handleSessionExpired, sessionTimeout);
  }, [clearSessionTimeout, handleSessionExpired, sessionTimeout]);

  /**
   * Parses time string (HH:MM) into hours and minutes
   */
  const parseTime = useCallback((timeStr: string): [number, number] | null => {
    if (!timeStr || typeof timeStr !== "string") return null;

    const parts = timeStr.split(":");
    if (parts.length !== 2) return null;

    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);

    if (
      isNaN(hours) ||
      isNaN(minutes) ||
      hours < 0 ||
      hours > 23 ||
      minutes < 0 ||
      minutes > 59
    ) {
      return null;
    }

    return [hours, minutes];
  }, []);

  /**
   * Checks if the last session was outside business hours or on a different day
   */
  const wasSessionStale = useCallback((): boolean => {
    if (!rawLastUsed) return false;

    const lastUsed = new Date(rawLastUsed);
    const now = new Date();

    // Check if it's a different day
    const isSameDay =
      lastUsed.getFullYear() === now.getFullYear() &&
      lastUsed.getMonth() === now.getMonth() &&
      lastUsed.getDate() === now.getDate();

    if (!isSameDay) return true;

    const serviceHours = outlet?.service_hours as ServiceHours | undefined;
    const openStr = serviceHours?.Open;
    const closeStr = serviceHours?.Close;

    // If no service hours defined, assume 24/7 operation
    if (!openStr || !closeStr) return false;

    const openTime = parseTime(openStr);
    const closeTime = parseTime(closeStr);

    if (!openTime || !closeTime) return false;

    const [openH, openM] = openTime;
    const [closeH, closeM] = closeTime;

    const todayOpen = new Date(now);
    todayOpen.setHours(openH, openM, 0, 0);

    const todayClose = new Date(now);
    todayClose.setHours(closeH, closeM, 0, 0);

    // Handle overnight operations (e.g., 22:00 - 06:00)
    if (todayClose <= todayOpen) {
      // Check if last used time falls within the overnight window
      const isInCurrentDayWindow = lastUsed >= todayOpen;
      const isInNextDayWindow = lastUsed <= todayClose;
      return !(isInCurrentDayWindow || isInNextDayWindow);
    }

    // Normal day operation
    return lastUsed < todayOpen || lastUsed > todayClose;
  }, [rawLastUsed, outlet?.service_hours, parseTime]);

  /**
   * Handles user activity with debouncing to prevent excessive timer resets
   */
  const handleUserActivity = useCallback(() => {
    if (!isActiveRef.current) return;

    // Debounce rapid user interactions
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      resetSessionTimer();
    }, SESSION_CONFIG.DEBOUNCE_DELAY);
  }, [resetSessionTimer]);

  /**
   * Handles app state changes (foreground/background transitions)
   */
  const handleAppStateChange = useCallback(
    (nextAppState: AppStateStatus) => {
      const wasActive = appStateRef.current === "active";
      const isBecomingActive = nextAppState === "active";
      const isGoingInactive = nextAppState.match(/inactive|background/);

      if (wasActive && isGoingInactive) {
        // App going to background
        isActiveRef.current = false;
        setLastUsed(new Date());
        clearSessionTimeout();
      } else if (isBecomingActive) {
        // App coming to foreground
        isActiveRef.current = true;

        if (wasSessionStale()) {
          handleSessionExpired();
        } else {
          resetSessionTimer();
        }
      }

      appStateRef.current = nextAppState;
    },
    [
      setLastUsed,
      clearSessionTimeout,
      wasSessionStale,
      handleSessionExpired,
      resetSessionTimer,
    ]
  );

  /**
   * Handles yes button when press
   */

  const onOK = () => {
    isActiveRef.current = true;
    setLastUsed(new Date());
  };

  const onClose = () => BackHandler.exitApp();

  // Initialize session management
  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );

    // Start the initial timer
    resetSessionTimer();

    return () => {
      clearSessionTimeout();
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
      subscription.remove();
    };
  }, [handleAppStateChange, resetSessionTimer, clearSessionTimeout]);

  return (
    <View style={{ flex: 1 }} onTouchStart={handleUserActivity}>
      {children}

      {/* {!isActiveRef?.current && (
        <Modal
          animationType="fade"
          visible={true}
          transparent
          onDismiss={() => {}}
          onRequestClose={() => {}}
          presentationStyle="overFullScreen">
          
          <Pressable className="flex-1 bg-black opacity-60" onPress={onOK} />

          <View
            className="border border-gray bg-white p-container rounded-xl"
            style={{
              position: "absolute",
              top: height / 2 - 100,
              left: 30,
              right: 30,
            }}>
            <Text className="text-2xl text-center text-primary font-alfredinoSemirounded mb-6">
              Are You Still There?
            </Text>

            <Text className="text-base text-center text-primary font-jostRegular">
              You've been inactive for a while. Please interact with the app to
              continue.
            </Text>

            <View className="flex flex-row mt-6">
              <CustomButton
                title="OK"
                handlePress={onOK}
                containerStyles="flex-1 rounded-xl p-3"
                textStyles="text-base text-white text-center font-jostMedium"
              />
            </View>
          </View>
        </Modal>
      )} */}
    </View>
  );
}
