import React from "react";
import { render, act } from "@testing-library/react-native";
import OrderScreen from "@/app/order";

// ── Focus simulation ───────────────────────────────────────────────────────
// Captures the useFocusEffect callback so tests can re-trigger it manually,
// simulating the user returning to the menu screen from a product screen.

let _focusCb: (() => void) | null = null;

jest.mock("expo-router", () => {
  const React = require("react");
  return {
    router: { replace: jest.fn(), navigate: jest.fn() },
    useFocusEffect: (cb: () => void) => {
      _focusCb = cb;
      React.useEffect(() => {
        cb();
      }, []);
    },
  };
});

// ── API spies ──────────────────────────────────────────────────────────────

const mockRequestGet = jest.fn();
const mockRequestPost = jest.fn();

jest.mock("@/hooks/useRequest", () => ({
  __esModule: true,
  default: jest.fn((_on: () => void, _off: () => void) => ({
    get: mockRequestGet,
    post: mockRequestPost,
  })),
}));

// ── Cart spy ───────────────────────────────────────────────────────────────

const mockCartGet = jest.fn();

jest.mock("@/hooks/useCart", () => ({
  __esModule: true,
  default: () => ({ get: mockCartGet }),
}));

// ── Stores ─────────────────────────────────────────────────────────────────

const mockOutlet = {
  code: "HQ",
  name: "Koppiku HQ",
  address: "123 Test St",
  service_hours: { Status: "Open" },
};

jest.mock("@/store/outlet.store", () => ({
  useOutletStore: () => ({
    outlet: mockOutlet,
    setOutlet: jest.fn(),
    isClosed: false,
    setIsClosed: jest.fn(),
  }),
}));

jest.mock("@/store/auth.store", () => ({
  useAuthStore: () => ({ customerId: "cust-123", isAuthenticated: true }),
}));

jest.mock("@/store/nearest-location.store", () => ({
  useNearestLocationStore: () => ({
    nearestLocation: null,
    setNearestLocation: jest.fn(),
  }),
}));

jest.mock("@/store/order.store", () => ({
  useOrderStore: () => ({
    recievingMethod: "Pickup",
    setIsRecievingMethodModalShow: jest.fn(),
    setRecievingMethod: jest.fn(),
  }),
}));

jest.mock("@/store/tabs.store", () => ({
  useTabsStore: () => ({ setActiveTab: jest.fn() }),
}));

// ── Context ────────────────────────────────────────────────────────────────

jest.mock("@/context/TabBarContext", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    setActiveTabUI: jest.fn(),
    activeTabUI: "order",
  })),
}));

// ── Hooks ──────────────────────────────────────────────────────────────────

jest.mock("@/hooks/useColorPalette", () => ({
  __esModule: true,
  default: () => ({
    primary: { DEFAULT: "#4a6a3a" },
    secondary: { 100: "#f0f0f0" },
  }),
}));

jest.mock("@/hooks/useSize", () => ({
  __esModule: true,
  default: () => ({ xs: 8, sm: 12, md: 16, lg: 24 }),
}));

// ── Native & third-party ───────────────────────────────────────────────────

jest.mock("react-native-safe-area-context", () => ({
  SafeAreaView: ({ children }: { children: React.ReactNode }) => children,
  useSafeAreaInsets: () => ({ bottom: 0, top: 0 }),
}));

jest.mock("@shopify/flash-list", () => ({
  FlashList: () => null,
}));

jest.mock("expo-status-bar", () => ({
  StatusBar: () => null,
}));

jest.mock("@/services/firebase-analytics", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    logScreenView: jest.fn().mockResolvedValue(undefined),
  })),
}));

jest.mock("moment", () => () => ({ format: () => "2:30 pm" }));

jest.mock("@/utils", () => ({
  serviceHoursParsing: jest.fn(() => null),
}));

jest.mock("@/components/AppOrder/MenuItem", () => "MenuItem");
jest.mock("@/components/CustomButton", () => "CustomButton");
jest.mock("@/components/Icon", () => "Icon");
jest.mock("react-native-reanimated", () =>
  require("react-native-reanimated/mock")
);

// ── Shared mock response ───────────────────────────────────────────────────

const mockMenuResponse = {
  success: true,
  isCancel: false,
  errorMessage: null,
  data: {
    menu: [{ title: "Coffee", icon: "", default_icon: "", items: [] }],
    outlet: mockOutlet,
    location: { ...mockOutlet, service_hours: { Status: "Open" } },
  },
};

// ── Setup ──────────────────────────────────────────────────────────────────

beforeEach(() => {
  jest.clearAllMocks();
  _focusCb = null;
  mockOutlet.code = "HQ";
  mockRequestGet.mockResolvedValue(mockMenuResponse);
  mockRequestPost.mockResolvedValue(mockMenuResponse);
  mockCartGet.mockResolvedValue(undefined);
});

// ── Tests ──────────────────────────────────────────────────────────────────

describe("OrderScreen scroll restoration", () => {
  it("calls the menu API on first focus", async () => {
    render(<OrderScreen />);
    await act(async () => {});

    expect(mockRequestGet).toHaveBeenCalledTimes(1);
  });

  it("does not call the menu API on re-focus when menus are already loaded", async () => {
    render(<OrderScreen />);
    await act(async () => {}); // first focus — loads menus

    expect(mockRequestGet).toHaveBeenCalledTimes(1);

    // Simulate user returning from product screen
    await act(async () => {
      _focusCb?.();
    });

    expect(mockRequestGet).toHaveBeenCalledTimes(1); // must still be 1
  });

  it("calls cart sync on every focus regardless of menu load state", async () => {
    render(<OrderScreen />);
    await act(async () => {});

    expect(mockCartGet).toHaveBeenCalledTimes(1);

    await act(async () => {
      _focusCb?.();
    });

    expect(mockCartGet).toHaveBeenCalledTimes(2);
  });

  it("re-fetches the menu API after outlet code changes", async () => {
    const { rerender } = render(<OrderScreen />);
    await act(async () => {}); // first focus

    expect(mockRequestGet).toHaveBeenCalledTimes(1);

    // Re-focus without outlet change — no extra fetch
    await act(async () => {
      _focusCb?.();
    });
    expect(mockRequestGet).toHaveBeenCalledTimes(1); // still 1

    // User switches outlet
    mockOutlet.code = "KLCC";
    rerender(<OrderScreen />);
    await act(async () => {});

    // Re-focus after outlet change — flag was reset, should re-fetch
    await act(async () => {
      _focusCb?.();
    });

    expect(mockRequestGet).toHaveBeenCalledTimes(2);
  });
});
