import NetInfo, { NetInfoState } from "@react-native-community/netinfo";
import { createContext, useContext, useEffect, useState } from "react";
import {
  BackHandler,
  Modal,
  Pressable,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import * as Updates from "expo-updates";
import CustomButton from "@/components/CustomButton";

const NetInfoContext = createContext<NetInfoState | null>(null);

export const NetInfoProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { height } = useWindowDimensions();
  const [netInfo, setNetInfo] = useState<NetInfoState | null>(null);

  const onAppReload = async () => {
    await Updates.reloadAsync();
  };

  const onAppClose = () => {
    BackHandler.exitApp();
  };

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setNetInfo(state);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  if (!netInfo) return;

  return (
    <NetInfoContext.Provider value={netInfo}>
      {children}
      {!netInfo?.isConnected && (
        <Modal
          animationType="fade"
          visible={true}
          transparent
          onDismiss={() => {}}
          onRequestClose={() => {}}
          presentationStyle="overFullScreen">
          {/* Backdrop */}
          <Pressable
            className="flex-1 bg-black opacity-60"
            onPress={() => {}}
          />
          {/* Backdrop */}

          <View
            className="border border-gray bg-white p-container rounded-xl"
            style={{
              position: "absolute",
              top: height / 2 - 100,
              left: 30,
              right: 30,
            }}>
            <Text className="text-2xl text-center text-primary font-alfredinoSemirounded mb-6">
              No Internet Connection
            </Text>

            <Text className="text-base text-center text-primary font-jostRegular">
              Please check your internet connection and try again
            </Text>

            <View className="flex flex-row mt-6">
              <CustomButton
                title="Close"
                variant="text"
                handlePress={onAppClose}
                containerStyles="flex-1 mr-2 p-3 rounded-xl"
                textStyles="text-base text-primary text-center font-jostMedium"
              />

              <CustomButton
                title="Try Again"
                handlePress={onAppReload}
                containerStyles="flex-1 rounded-xl p-3"
                textStyles="text-base text-white text-center font-jostMedium"
              />
            </View>
          </View>
        </Modal>
      )}
    </NetInfoContext.Provider>
  );
};

const useNetInfo = () => {
  const context = useContext(NetInfoContext);
  if (!context) {
    throw new Error("useNetInfo must be used within a NetInfoProvider");
  }
  return context;
};

export default useNetInfo;
