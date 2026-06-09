import { View, Text, ActivityIndicator } from "react-native";
import React, { useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Updates from "expo-updates";
import useColorPalette from "@/hooks/useColorPalette";

const NewUpdateScreen = () => {
  const color = useColorPalette();
  const { isDownloading, isUpdatePending } = Updates.useUpdates();

  useEffect(() => {
    if (isUpdatePending) {
      Updates.reloadAsync();
    }
  }, [isUpdatePending]);

  return (
    <SafeAreaView className="flex-1 bg-white">
      {isDownloading && (
        <View className="flex-1 items-center justify-center p-container">
          <ActivityIndicator size={50} color={color.primary.DEFAULT} />
          <Text className="text-lg text-center text-black mt-4 font-jostRegular">
            Updating...
          </Text>

          <Text className="text-lg text-center text-black font-jostRegular">
            An update is being downloaded. Please wait a moment. Thank you for
            your patience!
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
};

export default NewUpdateScreen;
