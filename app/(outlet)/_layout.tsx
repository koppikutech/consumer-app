import { View, Text } from "react-native";
import React from "react";
import { Stack } from "expo-router";
import { ClearOrderWarningProvider } from "@/context/ClearOrderWarningContext";

const OutletLayout = () => {
  return (
    <ClearOrderWarningProvider>
      <Stack>
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="state"
          options={{
            headerShown: false,
          }}
        />
        <Stack.Screen
          name="state-outlets"
          options={{
            headerShown: false,
          }}
        />
      </Stack>
    </ClearOrderWarningProvider>
  );
};

export default OutletLayout;
