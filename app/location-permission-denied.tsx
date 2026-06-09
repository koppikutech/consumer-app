import { View, Text, Pressable, Alert, Linking } from "react-native";
import React from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import useColorPalette from "@/hooks/useColorPalette";
import { useAuthStore } from "@/store/auth.store";
import * as Location from "expo-location";
import { Entypo } from "@expo/vector-icons";

const LocationPermissionDenied = () => {
  const color = useColorPalette();
  const { setLocation } = useAuthStore();

  const handleLocationPermission = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();

    if (status === "granted") {
      return getLocation();
    }

    if (status === "denied") {
      Alert.alert(
        "Location Permission Denied",
        "To enable location, go to your device settings.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Settings", onPress: () => Linking.openSettings() },
        ]
      );
      return;
    }

    // Request permission
    const { status: newStatus } =
      await Location.requestForegroundPermissionsAsync();
    if (newStatus === "granted") {
      getLocation();
    } else {
      Alert.alert(
        "Permission Denied",
        "Location access is required to continue."
      );
    }
  };

  const getLocation = async () => {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Highest,
    });

    if (!location.coords.longitude || !location.coords.latitude) return;

    setLocation({
      longitude: location.coords.longitude,
      latitude: location.coords.latitude,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 items-center justify-center p-container">
        <View className="flex items-center justify-center flex-1">
          <Entypo name="location" size={50} color={color.primary.DEFAULT} />
          <Text className="text-2xl text-center text-black mt-8 font-jostBold">
            Location Permission Denied
          </Text>

          <Text className="text-lg text-center text-black font-jostRegular">
            We need your location to provide the best experience
          </Text>
        </View>

        <Pressable
          onPress={handleLocationPermission}
          className="mt-4 bg-primary rounded-xl p-4 w-full">
          <Text className="text-lg text-center text-white font-jostRegular">
            Enable Location
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default LocationPermissionDenied;
