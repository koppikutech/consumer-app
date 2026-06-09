import React from "react";
import { Stack } from "expo-router";

const RewardsLayout = () => {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="[item]"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="more-rewards"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
};

export default RewardsLayout;
