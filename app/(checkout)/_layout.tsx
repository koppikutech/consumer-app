import React from "react";
import { Stack } from "expo-router";

const CheckoutScreen = () => {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="payment-method"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
};

export default CheckoutScreen;
