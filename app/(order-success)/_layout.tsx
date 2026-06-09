import React from "react";
import { Stack } from "expo-router";

const OrderSuccessLayout = () => {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
    </Stack>
  );
};

export default OrderSuccessLayout;
