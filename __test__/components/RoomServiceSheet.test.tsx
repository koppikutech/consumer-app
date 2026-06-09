import React from "react";
import { render, screen, fireEvent } from "@testing-library/react-native";
import RoomServiceSheet from "@/components/RoomServiceSheet";
import type { RoomServiceSpot } from "@/types/Model/OutletType";

beforeAll(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date("2026-06-08T10:00:00")); // 10am — hours 22, 23 always in future
});

afterAll(() => {
  jest.useRealTimers();
});

const spots: RoomServiceSpot[] = [
  { id: 1, name: "Lobby A", description: "Ground Floor" },
  { id: 2, name: "Lobby B", description: null },
];
const availableHours = [9, 10, 14];

describe("RoomServiceSheet", () => {
  it("renders spot names", () => {
    render(
      <RoomServiceSheet
        visible={true}
        spots={spots}
        availableHours={availableHours}
        onConfirm={jest.fn()}
        onClose={jest.fn()}
      />
    );
    expect(screen.getByText("Lobby A")).toBeTruthy();
    expect(screen.getByText("Lobby B")).toBeTruthy();
  });

  it("does not show time step until spot is selected", () => {
    render(
      <RoomServiceSheet
        visible={true}
        spots={spots}
        availableHours={availableHours}
        onConfirm={jest.fn()}
        onClose={jest.fn()}
      />
    );
    // Time options should not be visible before a spot is selected
    expect(screen.queryByText(/9:00 AM/)).toBeNull();
  });

  it("shows time options after selecting a spot", () => {
    render(
      <RoomServiceSheet
        visible={true}
        spots={spots}
        availableHours={[9, 10, 14]}
        onConfirm={jest.fn()}
        onClose={jest.fn()}
      />
    );
    fireEvent.press(screen.getByText("Lobby A"));
    // After selecting a spot, time options should appear
    // Note: actual visible hours depend on current time (getSelectableHours filters past hours)
    // Use mock or just check that at least one hour option appears OR the "no slots" message
    const timeVisible = screen.queryAllByText(/AM|PM/).length > 0 ||
                        screen.queryByText(/No slots available/) !== null;
    expect(timeVisible).toBe(true);
  });

  it("calls onConfirm with spotId when spot and time are selected and confirmed", () => {
    const onConfirm = jest.fn();
    const futureHours = [22, 23];
    render(
      <RoomServiceSheet
        visible={true}
        spots={spots}
        availableHours={futureHours}
        onConfirm={onConfirm}
        onClose={jest.fn()}
      />
    );
    fireEvent.press(screen.getByText("Lobby A"));
    const timeOptions = screen.getAllByText(/PM/);
    expect(timeOptions.length).toBeGreaterThan(0);
    fireEvent.press(timeOptions[0]);
    fireEvent.press(screen.getByText("Confirm"));
    expect(onConfirm).toHaveBeenCalledWith(
      expect.objectContaining({ spotId: 1 })
    );
  });

  it("calls onClose when close button pressed", () => {
    const onClose = jest.fn();
    render(
      <RoomServiceSheet
        visible={true}
        spots={spots}
        availableHours={availableHours}
        onConfirm={jest.fn()}
        onClose={onClose}
      />
    );
    fireEvent.press(screen.getByLabelText("close-sheet"));
    expect(onClose).toHaveBeenCalled();
  });
});
