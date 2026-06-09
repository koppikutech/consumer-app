import {
  Alert,
  Image,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useCallback, useState } from "react";
import useColorPalette from "@/hooks/useColorPalette";
import useSize from "@/hooks/useSize";
import { router, useFocusEffect } from "expo-router";
import useLoading from "@/context/LoadingContext";
import Input from "@/components/Input";
import PhoneNumberInput from "@/components/PhoneNumberInput";
import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import useProfile from "@/hooks/useProfile";
import CustomButton from "@/components/CustomButton";
import MonthSelect from "@/components/MonthSelect";
import Constants from "expo-constants";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as Linking from "expo-linking";
import * as Updates from "expo-updates";

const ProfileScreen = () => {
  const color = useColorPalette();
  const size = useSize();
  const { isLoading, loadingOn, loadingOff } = useLoading();
  const {
    profile,
    getProfile,
    handleChangeProfile,
    hasChanges,
    updateProfile,
    handleLogout,
    dateOfBirth,
    handleChangeBday,
  } = useProfile();

  const [otaVersion, setOtaVersion] = useState<string | null>(null);

  const handleContactSupport = async () => {
    loadingOn();
    const whatsapp = "https://wa.me/60106622448";

    // Check if the device supports
    const supported = await Linking.canOpenURL(whatsapp);

    if (supported) {
      await Linking.openURL(whatsapp);
    } else {
      Alert.alert(
        "WhatsApp Not Available",
        "It looks like WhatsApp is not installed or cannot be opened on your device. Please contact us at hello@koppiku.com.my for assistance.",
      );
    }

    loadingOff();
  };

  useFocusEffect(
    useCallback(() => {
      // (async () => {
      //   const deviceToken = await getFCMToken();
      //   if (deviceToken) {
      //     setDeviceToken(deviceToken);
      //   }
      // })();

      const controller = new AbortController();

      getProfile(controller.signal);

      const getOtaVersion = () => {
        try {
          if (Updates.isEnabled) {
            const version = Updates.updateId;
            if (version) {
              setOtaVersion(version);
            }
          }
        } catch (error) {}
      };
      getOtaVersion();

      return () => {
        controller.abort();
      };
    }, []),
  );

  return (
    <SafeAreaView className="flex-1 bg-primary-300">
      <StatusBar style="auto" />
      <ScrollView
        overScrollMode="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: size.xs * 15,
          flexGrow: 1,
        }}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              const controller = new AbortController();
              const { signal } = controller;

              getProfile(signal);

              return () => {
                controller.abort();
              };
            }}
            colors={[color.primary.DEFAULT]}
            tintColor={color.primary.DEFAULT}
          />
        }>
        <View className="flex-1 flex justify-center px-container">
          <Image
            source={require("@/assets/images/icons/profile-info.png")}
            className="self-center w-36 h-36 mb-6"
            resizeMode="contain"
          />
          <Text className="font-alfredinoSemirounded text-xl uppercase text-white mb-6">
            Profile Information
          </Text>

          {/* {deviceToken && (
            <Input
              title="Device Token"
              value={deviceToken}
              placeholder=""
              handleChangeText={text => {}}
              titleStyles="text-white"
              otherStyles="mb-4"
              multiline
            />
          )} */}

          <Input
            title="First Name"
            value={profile?.first_name}
            placeholder=""
            handleChangeText={text => handleChangeProfile("first_name", text)}
            titleStyles="text-white"
            otherStyles="mb-4"
          />

          <Input
            title="Last Name"
            value={profile?.last_name}
            placeholder=""
            handleChangeText={text => handleChangeProfile("last_name", text)}
            titleStyles="text-white"
            otherStyles="mb-4"
          />

          <Text className="text-inputLabel text-white font-medium mb-2">
            Date of Birth
          </Text>
          <View className="flex flex-row mb-4">
            <Input
              title=""
              value={dateOfBirth?.day}
              placeholder="DD"
              handleChangeText={text => handleChangeBday("day", text)}
              titleStyles="text-white"
              inputStyle="text-center"
              otherStyles="w-1/4 mr-2"
              inputMode="numeric"
              maxLength={2}
            />
            <MonthSelect
              title=""
              placeholder="Month"
              handleChangeMonth={({ id, name }) =>
                handleChangeBday("month", { id, name })
              }
              otherStyles="flex-1 mr-2"
              value={dateOfBirth?.month.name}
            />
            <Input
              title=""
              value={dateOfBirth?.year}
              placeholder="YYYY"
              handleChangeText={text => handleChangeBday("year", text)}
              titleStyles="text-white"
              inputStyle="text-center"
              otherStyles="w-1/4"
              inputMode="numeric"
              maxLength={4}
            />
          </View>

          <PhoneNumberInput
            title="Phone number"
            value={profile?.mobile_no as string}
            placeholder="Enter your phone number"
            countryCodeValue={text => console.log(text)}
            handleChangeText={text => handleChangeProfile("mobile_no", text)}
            otherStyles="mb-4"
            readonly
          />

          <Input
            title="Email Address"
            value={profile?.email}
            placeholder=""
            handleChangeText={text => handleChangeProfile("email", text)}
            titleStyles="text-white"
            otherStyles="mb-4"
          />
          {hasChanges && (
            <CustomButton
              containerStyles="w-full mb-4"
              title="Save Changes"
              textStyles="font-alfredinoSemirounded uppercase text-base"
              handlePress={() => {
                const controller = new AbortController();
                const { signal } = controller;

                updateProfile(signal);

                return () => {
                  controller.abort();
                };
              }}
              isDisabled={!hasChanges}
            />
          )}

          <Text className="font-alfredinoSemirounded text-xl uppercase text-white mb-6">
            Account & activity
          </Text>

          <Pressable
            onPress={() => router.navigate("/(profile)/order-history")}
            className="flex flex-row items-center space-x-2 p-2 mb-2">
            <MaterialIcons name="list-alt" color="#FFF" size={24} />
            <Text className="font-jostMedium text-sm text-white">
              Order History
            </Text>
          </Pressable>
          <View className="h-[1px] bg-white mb-2" />
          <Pressable
            onPress={handleContactSupport}
            className="flex flex-row items-center space-x-2 p-2 mb-2">
            <MaterialCommunityIcons name="face-agent" color="#FFF" size={24} />
            <Text className="font-jostMedium text-sm text-white">
              Customer Support
            </Text>
          </Pressable>
          <View className="h-[1px] bg-white mb-2" />
          <Pressable
            onPress={handleLogout}
            className="flex flex-row items-center space-x-2 p-2 mb-2">
            <MaterialCommunityIcons name="logout" color="#FFF" size={24} />
            <Text className="font-jostMedium text-sm text-white ">Logout</Text>
          </Pressable>

          {/* App version */}
          {Boolean(Constants?.expoConfig?.version) && (
            <View
              style={{
                position: "absolute",
                right: 0,
                top: 12,
                marginRight: 12,
              }}>
              <Text className="font-jostRegular text-xs text-white text-center">
                {otaVersion
                  ? `v${Constants?.expoConfig?.version} (${otaVersion?.slice(0, 8)})`
                  : `v${Constants?.expoConfig?.version}`}
              </Text>
            </View>
          )}

          {/* <Pressable
            onPress={() => {}}
            className="flex flex-row items-center space-x-2 p-2">
            <MaterialIcons name="delete" color="#FFF" size={24} />
            <Text className="font-jostMedium text-sm text-white">
              Delete Account
            </Text>
          </Pressable> */}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;
