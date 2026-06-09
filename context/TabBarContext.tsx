import React from "react";
import {
  CartInfoTabBar,
  CheckoutTabBar,
  OrderTabBar,
  TabBar,
} from "@/components/TabBar";
import { ActiveTabUI, useTabsUIStore } from "@/store/tabui.store";
import { useSegments } from "expo-router";
import { createContext, useContext, useEffect, useMemo } from "react";
import useLoading from "./LoadingContext";
import EditMenuTabbar from "@/components/TabBar/EditMenuTabbar";
import { Tabs, useTabsStore } from "@/store/tabs.store";
import { usePaymentStore } from "@/store/payment.store";

type TabBarContextType = {
  activeTabUI: ActiveTabUI;
  setActiveTabUI: (activeTabUI: ActiveTabUI) => void;
};

const TabBarContext = createContext<TabBarContextType | null>(null);

export const TabBarProvider = ({ children }: { children: React.ReactNode }) => {
  const segments: string[] = useSegments();
  const { isLoading } = useLoading();
  const { isLoading: isPaymetLoading } = usePaymentStore();
  const activeTabUI = useTabsUIStore(state => state.activeTabUI);
  const setActiveTabUI = useTabsUIStore(state => state.setActiveTabUI);
  const { setActiveTab } = useTabsStore();

  // Memoize activeTabUI to avoid unnecessary re-renders
  const computedActiveTabUI: ActiveTabUI = useMemo(() => {
    if (segments.includes("home")) return "tabbar";
    if (segments.includes("cart")) return "cart";
    if (segments.includes("order")) return "cart";
    if (segments.includes("item-vouchers")) return "none";
    if (segments.includes("vouchers")) return "none";
    if (segments.includes("(checkout)") && !isPaymetLoading) return "checkout";
    if (segments.includes("(checkout-new)") && !isPaymetLoading)
      return "checkout";
    if (segments.includes("(product)")) return "order";
    if (segments.includes("(rewards)") && segments.includes("[item]"))
      return "none";
    if (segments.includes("(rewards)") && segments.includes("more-rewards"))
      return "none";
    if (segments.includes("(rewards)")) return "tabbar";
    if (segments.includes("(edit-product)")) return "edit-product";
    if (
      segments.includes("(profile)") &&
      segments.includes("order-history-details")
    )
      return "none";
    if (segments.includes("(profile)") && segments.includes("order-history"))
      return "none";
    if (segments.includes("(profile)")) return "tabbar";
    if (segments.includes("(product-with-rewards)")) return "order";
    return "none";
  }, [segments, isPaymetLoading]);

  //Memoize activeTab to avoid unnecessary re-renders
  const computedActiveTab: Tabs = useMemo(() => {
    if (segments.includes("home")) return "home";
    if (segments.includes("(rewards)")) return "rewards";
    if (segments.includes("(profile)")) return "profile";
    if (segments.includes("order")) return "order";
    return "home";
  }, [segments]);

  // Update store only if value changes
  useEffect(() => {
    if (activeTabUI !== computedActiveTabUI) {
      setActiveTabUI(computedActiveTabUI);
      setActiveTab(computedActiveTab);
    }
  }, [computedActiveTabUI, activeTabUI, setActiveTabUI, isPaymetLoading]);

  return (
    <TabBarContext.Provider
      value={{
        activeTabUI,
        setActiveTabUI,
      }}>
      {children}

      {!isLoading && (
        <>
          {activeTabUI === "tabbar" && <TabBar />}
          {activeTabUI === "cart" && <CartInfoTabBar />}
          {activeTabUI === "order" && <OrderTabBar />}
          {activeTabUI === "checkout" && <CheckoutTabBar />}
          {activeTabUI === "edit-product" && <EditMenuTabbar />}
        </>
      )}
    </TabBarContext.Provider>
  );
};

const useTabBar = () => {
  const context = useContext(TabBarContext);
  if (!context) {
    throw new Error("useTabBar must be used within a TabBarProvider");
  }
  return context;
};

export default useTabBar;
