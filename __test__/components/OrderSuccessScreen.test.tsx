import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react-native";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import useOrder from "@/hooks/useOrder";
import VouchersScreen from "@/app/(order-success)/index";

// ── Mocks ──────────────────────────────────────────────────────────────────

jest.mock("react-native-view-shot", () => ({
  captureRef: jest.fn(),
}));

jest.mock("expo-sharing", () => ({
  shareAsync: jest.fn(),
}));

jest.mock("expo-router", () => ({
  router: { replace: jest.fn() },
  useFocusEffect: (cb: () => () => void) => {
    const cleanup = cb();
    return cleanup;
  },
}));

jest.mock("@/hooks/useOrder", () => jest.fn());

jest.mock("@/context/RequestReviewContext", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    requestReviewModalOpen: jest.fn(),
    requestReviewModalClose: jest.fn(),
  })),
}));

jest.mock("@/services/firebase-analytics", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    logScreenView: jest.fn().mockResolvedValue(undefined),
  })),
}));

jest.mock("@/store/tabs.store", () => ({
  useTabsStore: () => ({ setActiveTab: jest.fn() }),
}));

jest.mock("@/store/tabui.store", () => ({
  useTabsUIStore: () => ({}),
}));

jest.mock("expo-linear-gradient", () => ({
  LinearGradient: "LinearGradient",
}));

jest.mock("moment", () => () => ({ format: () => "2:30 pm" }));

jest.mock("lucide-react-native", () => ({
  Share2: "Share2",
}));

jest.mock("@/hooks/useColorPalette", () => () => ({
  primary: { DEFAULT: "#4a6a3a" },
}));

// ── Test data ──────────────────────────────────────────────────────────────

const mockOrderAgainRes = {
  order: {
    order_type_code: "P",
    order_ref_id: "ORD-0042",
    loc_name: "Koppiku KLCC",
    loc_address: "Lot 241, KLCC",
    advcdo_earned_points: 1200,
    req_time: "2026-06-08T14:30:00",
    total_amount: "22.00",
  },
};

const mockOrderAgainData = [
  {
    id: "1",
    line_desc: "Oat Latte",
    quantity: 1,
    net_amount: "12.00",
    tax_amount: "2.00",
    modifiers: [],
    item_discount_code: null,
    item_discount: null,
  },
];

const mockUseOrder = useOrder as jest.MockedFunction<typeof useOrder>;
const mockCaptureRef = captureRef as jest.MockedFunction<typeof captureRef>;
const mockShareAsync = Sharing.shareAsync as jest.MockedFunction<
  typeof Sharing.shareAsync
>;

const baseUseOrderMock = {
  orderAgain: jest.fn(),
  orderAgainData: [] as any[],
  orderAgainRes: null as any,
  reOrderAgain: jest.fn(),
  getOrderDetail: jest.fn(),
  getOrderHistory: jest.fn(),
  orderHistories: null as any,
  orderHistory: null as any,
};

beforeEach(() => {
  jest.clearAllMocks();
});

// ── Tests ──────────────────────────────────────────────────────────────────

describe("OrderSuccessScreen share FAB", () => {
  it("does not render the share FAB when orderAgainRes is null", () => {
    mockUseOrder.mockReturnValue({
      ...baseUseOrderMock,
      orderAgain: jest.fn(),
      orderAgainData: [],
      orderAgainRes: null,
    });

    render(<VouchersScreen />);

    expect(screen.queryByLabelText("Share receipt")).toBeNull();
  });

  it("renders the share FAB when orderAgainRes is populated", () => {
    mockUseOrder.mockReturnValue({
      ...baseUseOrderMock,
      orderAgain: jest.fn(),
      orderAgainData: mockOrderAgainData,
      orderAgainRes: mockOrderAgainRes,
    });

    render(<VouchersScreen />);

    expect(screen.getByLabelText("Share receipt")).toBeTruthy();
  });

  it("calls captureRef with jpg format and 0.95 quality when FAB is pressed", async () => {
    mockCaptureRef.mockResolvedValue("file://tmp/receipt.jpg");
    mockShareAsync.mockResolvedValue(undefined);
    mockUseOrder.mockReturnValue({
      ...baseUseOrderMock,
      orderAgain: jest.fn(),
      orderAgainData: mockOrderAgainData,
      orderAgainRes: mockOrderAgainRes,
    });

    render(<VouchersScreen />);

    await act(async () => {
      fireEvent.press(screen.getByLabelText("Share receipt"));
    });

    expect(mockCaptureRef).toHaveBeenCalledWith(
      expect.any(Object),
      { format: "jpg", quality: 0.95 }
    );
  });

  it("calls shareAsync with the URI returned by captureRef", async () => {
    const fakeUri = "file://tmp/receipt.jpg";
    mockCaptureRef.mockResolvedValue(fakeUri);
    mockShareAsync.mockResolvedValue(undefined);
    mockUseOrder.mockReturnValue({
      ...baseUseOrderMock,
      orderAgain: jest.fn(),
      orderAgainData: mockOrderAgainData,
      orderAgainRes: mockOrderAgainRes,
    });

    render(<VouchersScreen />);

    await act(async () => {
      fireEvent.press(screen.getByLabelText("Share receipt"));
    });

    expect(mockShareAsync).toHaveBeenCalledWith(fakeUri, {
      mimeType: "image/jpeg",
    });
  });

  it("disables the FAB while captureRef is in flight", async () => {
    let resolveCapture!: (uri: string) => void;
    mockCaptureRef.mockReturnValue(
      new Promise<string>((resolve) => {
        resolveCapture = resolve;
      })
    );
    mockUseOrder.mockReturnValue({
      ...baseUseOrderMock,
      orderAgain: jest.fn(),
      orderAgainData: mockOrderAgainData,
      orderAgainRes: mockOrderAgainRes,
    });

    render(<VouchersScreen />);
    fireEvent.press(screen.getByLabelText("Share receipt"));

    expect(screen.getByLabelText("Share receipt")).toBeDisabled();

    // Clean up the dangling promise
    await act(async () => {
      resolveCapture("file://tmp/receipt.jpg");
    });
  });

  it("re-enables the FAB after shareAsync resolves", async () => {
    mockCaptureRef.mockResolvedValue("file://tmp/receipt.jpg");
    mockShareAsync.mockResolvedValue(undefined);
    mockUseOrder.mockReturnValue({
      ...baseUseOrderMock,
      orderAgain: jest.fn(),
      orderAgainData: mockOrderAgainData,
      orderAgainRes: mockOrderAgainRes,
    });

    render(<VouchersScreen />);

    await act(async () => {
      fireEvent.press(screen.getByLabelText("Share receipt"));
    });

    expect(screen.getByLabelText("Share receipt")).not.toBeDisabled();
  });

  it("re-enables the FAB and does not crash when captureRef throws", async () => {
    mockCaptureRef.mockRejectedValue(new Error("out of memory"));
    mockUseOrder.mockReturnValue({
      ...baseUseOrderMock,
      orderAgain: jest.fn(),
      orderAgainData: mockOrderAgainData,
      orderAgainRes: mockOrderAgainRes,
    });

    render(<VouchersScreen />);

    await act(async () => {
      fireEvent.press(screen.getByLabelText("Share receipt"));
    });

    expect(screen.getByLabelText("Share receipt")).not.toBeDisabled();
    expect(mockShareAsync).not.toHaveBeenCalled();
  });
});
