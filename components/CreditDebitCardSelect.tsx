import React, { useState } from "react";
import { Text, View, Animated, Pressable, Image } from "react-native";
import { ChevronDownIcon } from "lucide-react-native";
import { FontAwesome6 } from "@expo/vector-icons";
import useColorPalette from "@/hooks/useColorPalette";

export default function CreditDebitCardSelect({
  onSelectOption,
}: {
  onSelectOption: (option: string) => void;
}) {
  const { primary } = useColorPalette();
  const [isOpen, setIsOpen] = useState(false);
  const [heightAnim] = useState(new Animated.Value(0));

  const onSelect = (option: string) => {
    onSelectOption(option);
    toggleDropdown();
  };

  const toggleDropdown = () => {
    setIsOpen(prev => !prev);

    // Animate height
    Animated.timing(heightAnim, {
      toValue: isOpen ? 0 : 100,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  return (
    <View
      className="bg-white rounded-xl p-4 mx-container mt-4"
      style={{
        shadowColor: "#000",
        shadowOffset: {
          width: 0,
          height: 1,
        },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
        elevation: 3,
      }}>
      {/* Header */}
      <Pressable
        onPress={toggleDropdown}
        className="flex-row items-center justify-between">
        <View className="flex-row items-center space-x-4">
          <FontAwesome6 name="credit-card" size={24} color={primary[300]} />
          <Text className="text-sm font-jostRegular text-primary">
            Credit/Debit Card
          </Text>
        </View>
        <ChevronDownIcon
          className={`text-primary ${isOpen ? "rotate-180" : ""}`}
          size={20}
        />
      </Pressable>

      {/* Dropdown */}
      <Animated.View
        style={{ height: heightAnim }}
        className="overflow-hidden mt-2">
        <View className="p-2 space-y-2">
          <Pressable className="py-2 px-4" onPress={() => onSelect("Option 1")}>
            <Text className="text-primary">Option 1</Text>
          </Pressable>
          <Pressable className="py-2 px-4" onPress={() => onSelect("Option 2")}>
            <Text className="text-primary">Option 2</Text>
          </Pressable>
          <Pressable className="py-2 px-4" onPress={() => onSelect("Option 3")}>
            <Text className="text-primary">Option 3</Text>
          </Pressable>
        </View>
      </Animated.View>
    </View>
  );
}
