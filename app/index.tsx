import useColorPalette from "@/hooks/useColorPalette";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const color = useColorPalette();
  return (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "#FFF",
      }}>
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size={50} color={color.primary.DEFAULT} />
      </View>
    </View>
  );
}
