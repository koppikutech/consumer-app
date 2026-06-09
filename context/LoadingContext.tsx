import useColorPalette from "@/hooks/useColorPalette";
import { createContext, useContext, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";

type LoadingContextType = {
  isLoading: boolean;
  loadingOn: () => void;
  loadingOff: () => void;
};

const LoadingContext = createContext<LoadingContextType | null>(null);

export const LoadingProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const color = useColorPalette();
  const { height, width } = useWindowDimensions();
  const [isLoading, setIsLoading] = useState(false);

  const loadingOn = () => setIsLoading(true);
  const loadingOff = () => setIsLoading(false);

  return (
    <LoadingContext.Provider
      value={{
        isLoading,
        loadingOn,
        loadingOff,
      }}>
      {children}
      {/* {isLoading && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "#FFF",
          }}>
          <View
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
            <ActivityIndicator size={50} color={color.primary.DEFAULT} />
          </View>
        </View>
      )} */}

      {isLoading && (
        <View className="flex-1 absolute top-0 left-0 right-0 bottom-0">
          {/* Backdrop */}
          <View className="flex-1 bg-black opacity-60" />
          {/* Backdrop */}

          <View className="absolute top-0 left-0 right-0 bottom-0 justify-center items-center">
            <View className="border border-gray bg-white p-4 rounded-xl w-36">
              <ActivityIndicator size={50} color={color.primary.DEFAULT} />
              <Text className="text-base text-center text-black font-jostRegular mt-2">
                Loading...
              </Text>
            </View>
          </View>
        </View>
      )}
    </LoadingContext.Provider>
  );
};

const useLoading = () => {
  const context = useContext(LoadingContext);
  if (!context) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
};

export default useLoading;
