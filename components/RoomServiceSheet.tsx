import React, { useEffect, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import type { RoomServiceSpot } from "@/types/Model/OutletType";

export type RoomServiceConfirmPayload = {
  spotId: number;
  spotName: string;
  time: string;       // ISO datetime string
  timeLabel: string;  // e.g. "2:00 PM"
};

type RoomServiceSheetProps = {
  visible: boolean;
  spots: RoomServiceSpot[];
  availableHours: number[];
  onConfirm: (payload: RoomServiceConfirmPayload) => void;
  onClose: () => void;
};

function formatHour(h: number): string {
  if (h === 0) return "12:00 AM";
  if (h < 12) return `${h}:00 AM`;
  if (h === 12) return "12:00 PM";
  return `${h - 12}:00 PM`;
}

function hourToISOString(h: number): string {
  const d = new Date();
  d.setHours(h, 0, 0, 0);
  // Format as "YYYY-MM-DD HH:mm:ss" in local time (server expects local time)
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(h)}:00:00`;
}

function getSelectableHours(hours: number[]): number[] {
  const now = new Date();
  const cutoff = new Date(now.getTime() + 15 * 60 * 1000);
  return hours.filter((h) => {
    const slot = new Date();
    slot.setHours(h, 0, 0, 0);
    return slot >= cutoff;
  });
}

const KOPPIKU_GREEN = "#486A34";

const RoomServiceSheet = ({
  visible,
  spots,
  availableHours,
  onConfirm,
  onClose,
}: RoomServiceSheetProps) => {
  const [selectedSpot, setSelectedSpot] = useState<RoomServiceSpot | null>(null);
  const [selectedHour, setSelectedHour] = useState<number | null>(null);

  const sheetPosition = useSharedValue(1000);
  const backdropOpacity = useSharedValue(0);

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetPosition.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  useEffect(() => {
    if (visible) {
      sheetPosition.value = withTiming(0, { duration: 200 });
      backdropOpacity.value = withTiming(1, { duration: 200 });
    } else {
      sheetPosition.value = withTiming(1000, { duration: 200 });
      backdropOpacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible]);

  // Reset selections when sheet closes
  useEffect(() => {
    if (!visible) {
      setSelectedSpot(null);
      setSelectedHour(null);
    }
  }, [visible]);

  const selectableHours = getSelectableHours(availableHours);
  const canConfirm = selectedSpot !== null && selectedHour !== null;

  const handleConfirm = () => {
    if (!canConfirm || selectedSpot === null || selectedHour === null) return;
    onConfirm({
      spotId: selectedSpot.id,
      spotName: selectedSpot.name,
      time: hourToISOString(selectedHour),
      timeLabel: formatHour(selectedHour),
    });
  };

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Backdrop */}
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable style={styles.backdropPressable} onPress={onClose} />
        </Animated.View>

        {/* Sheet */}
        <Animated.View style={[styles.sheet, sheetStyle]}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Room Service</Text>
            <Pressable
              accessibilityLabel="close-sheet"
              onPress={onClose}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Step 1: Spot Selection */}
            <Text style={styles.sectionLabel}>Select a Spot</Text>
            {spots.map((spot) => {
              const isSelected = selectedSpot?.id === spot.id;
              return (
                <Pressable
                  key={spot.id}
                  onPress={() => {
                    setSelectedSpot(spot);
                    setSelectedHour(null);
                  }}
                  style={[
                    styles.spotItem,
                    isSelected && styles.spotItemSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.spotName,
                      isSelected && styles.spotNameSelected,
                    ]}
                  >
                    {spot.name}
                  </Text>
                  {spot.description ? (
                    <Text
                      style={[
                        styles.spotDescription,
                        isSelected && styles.spotDescriptionSelected,
                      ]}
                    >
                      {spot.description}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}

            {/* Step 2: Time Selection (only shown after spot is selected) */}
            {selectedSpot !== null && (
              <View style={styles.timeSection}>
                <Text style={styles.sectionLabel}>Select a Time</Text>
                {selectableHours.length === 0 ? (
                  <Text style={styles.noSlotsText}>No slots available</Text>
                ) : (
                  <View style={styles.timeGrid}>
                    {selectableHours.map((h) => {
                      const isSelected = selectedHour === h;
                      return (
                        <Pressable
                          key={h}
                          onPress={() => setSelectedHour(h)}
                          style={[
                            styles.timeChip,
                            isSelected && styles.timeChipSelected,
                          ]}
                        >
                          <Text
                            style={[
                              styles.timeChipText,
                              isSelected && styles.timeChipTextSelected,
                            ]}
                          >
                            {formatHour(h)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            )}

            {/* Confirm Button */}
            <Pressable
              onPress={handleConfirm}
              disabled={!canConfirm}
              style={[
                styles.confirmButton,
                !canConfirm && styles.confirmButtonDisabled,
              ]}
            >
              <Text style={styles.confirmButtonText}>Confirm</Text>
            </Pressable>
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  backdrop: {
    backgroundColor: "rgba(0,0,0,0.75)",
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
  },
  backdropPressable: {
    flex: 1,
  },
  sheet: {
    backgroundColor: "white",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: "80%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    color: KOPPIKU_GREEN,
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 18,
    color: "#666",
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
    marginBottom: 8,
    marginTop: 4,
  },
  spotItem: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  spotItemSelected: {
    borderColor: KOPPIKU_GREEN,
    backgroundColor: "#EAF2E3",
  },
  spotName: {
    fontSize: 16,
    color: "#333",
    fontWeight: "500",
  },
  spotNameSelected: {
    color: KOPPIKU_GREEN,
  },
  spotDescription: {
    fontSize: 12,
    color: "#888",
    marginTop: 2,
  },
  spotDescriptionSelected: {
    color: KOPPIKU_GREEN,
  },
  timeSection: {
    marginTop: 16,
  },
  noSlotsText: {
    fontSize: 14,
    color: "#888",
    fontStyle: "italic",
  },
  timeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  timeChip: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  timeChipSelected: {
    borderColor: KOPPIKU_GREEN,
    backgroundColor: KOPPIKU_GREEN,
  },
  timeChipText: {
    fontSize: 14,
    color: "#333",
  },
  timeChipTextSelected: {
    color: "white",
  },
  confirmButton: {
    backgroundColor: KOPPIKU_GREEN,
    borderRadius: 8,
    padding: 14,
    alignItems: "center",
    marginTop: 20,
    marginBottom: 8,
  },
  confirmButtonDisabled: {
    opacity: 0.4,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
  },
});

export default RoomServiceSheet;
