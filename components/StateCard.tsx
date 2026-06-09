import { FC, ReactNode } from "react";
import { Image, Text, View } from "react-native";

interface StateCardProps {
  label: string;
  icon: ReactNode;
}

const StateCard: FC<StateCardProps> = ({ label, icon }) => {
  return (
    <View className="bg-primary-900 rounded-xl p-4 h-36 relative flex items-center justify-between">
      <Text className="font-alfredinoSemirounded uppercase text-2xl text-primary text-center">
        {label}
      </Text>

      {/* Half-Round Background */}
      <Image
        source={require("@/assets/images/icons/half-round.png")}
        className="w-40 h-20 self-center -m-4"
        resizeMode="cover"
      />

      {/* Main Icon */}
      {icon}

      {/* Decorative Images */}
      <Image
        source={require("@/assets/images/icons/outlet-cup.png")}
        className="w-36 h-24 absolute -left-8 top-[20%]"
        resizeMode="cover"
      />
      <Image
        source={require("@/assets/images/icons/outlet-cup-2.png")}
        className="w-36 h-24 absolute -right-8 top-[20%]"
        resizeMode="cover"
      />
      <Image
        source={require("@/assets/images/icons/star.png")}
        className="w-8 h-8 absolute left-20 bottom-4"
        resizeMode="contain"
      />
      <Image
        source={require("@/assets/images/icons/star.png")}
        className="w-8 h-8 absolute right-24 top-16"
        resizeMode="contain"
      />
    </View>
  );
};

export default StateCard;
