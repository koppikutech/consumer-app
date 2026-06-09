import { View, Text, Image } from "react-native";
import React from "react";

/**
 * PointsTier component
 * @description
 * A component that displays the user's points and tier
 */
const PointsTier = () => {
  return (
    <View
      className="mx-container flex flex-row items-center bg-white border border-primary-500 p-4 rounded-xl mb-4"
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
      <View className="self-start flex-1 mr-4">
        <View className="flex flex-row items-center mb-1">
          <Image
            source={require("@/assets/images/icons/koppiku-points.png")}
            className="self-center w-8 h-8 mr-1"
            resizeMode="contain"
          />
          <Text className="text-base font-jostMedium text-primary">
            Koppiku Points
          </Text>
        </View>
        <Text className="text-2xl font-jostMedium text-primary">20 pts</Text>
        <View className="bg-primary-600 rounded-full self-start">
          <Text
            numberOfLines={1}
            className="text-[9px] font-jostRegular text-primary py-1 px-2 self-start">
            Earn 10 more points for 20% off!
          </Text>
        </View>
      </View>

      {/* Divider */}
      <View className="w-[0.5px] h-full bg-primary-500 mx-4" />

      <View className="self-start flex-1">
        <View className="flex flex-row items-center mb-1">
          <Image
            source={require("@/assets/images/icons/koppiku-tier.png")}
            className="self-center w-8 h-8 mr-1"
            resizeMode="contain"
          />
          <Text className="text-base font-jostMedium text-primary">
            Koppiku Tier
          </Text>
        </View>
        <Text className="text-2xl font-alfredinoSemirounded text-primary">
          Gold
        </Text>
      </View>
    </View>
  );
};

export default PointsTier;
