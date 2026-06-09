import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  SafeAreaView,
} from "react-native";
import Icon from "./Icon";
import useSize from "@/hooks/useSize";
import useColorPalette from "@/hooks/useColorPalette";

export type PhoneNumberInputProps = {
  title: string;
  value: string;
  countryCodeValue: (code: string) => void;
  placeholder: string;
  handleChangeText: (text: string) => void;
  otherStyles?: string;
  isError?: boolean;
  readonly?: boolean;
  isErrorText?: string[];
};

const COUNTRY_CODE_OPTIONS = [
  {
    label: "+60",
    value: "60",
  },
  {
    label: "+61",
    value: "61",
  },
  {
    label: "+62",
    value: "62",
  },
  {
    label: "+63",
    value: "63",
  },
  {
    label: "+64",
    value: "64",
  },
  {
    label: "+65",
    value: "65",
  },
  {
    label: "+66",
    value: "66",
  },
  {
    label: "+67",
    value: "67",
  },
  {
    label: "+68",
    value: "68",
  },
  {
    label: "+69",
    value: "69",
  },
  {
    label: "+70",
    value: "70",
  },
];

/**
 * Phone number input component
 * @param title - The title of the phone number input
 * @param value - The value of the phone number input
 * @param countryCodeValue - The function to set the country code value
 * @param placeholder - The placeholder of the phone number input
 * @param handleChangeText - The function to be called when the text changes
 * @param otherStyles - The other styles for the phone number input
 * @param isError - The flag to show error
 * @param isErrorText - The error text to be shown
 * @returns The phone number input component
 */
const PhoneNumberInput = ({
  title,
  value,
  countryCodeValue,
  placeholder,
  handleChangeText,
  otherStyles,
  isError,
  isErrorText,
  readonly = false,
  ...props
}: PhoneNumberInputProps) => {
  const screenSize = useSize();
  const colorPalette = useColorPalette();
  const [countryCode, setCountryCode] = useState(COUNTRY_CODE_OPTIONS[0]);
  const [showCountryCodeModal, setShowCountryCodeModal] = useState(false);

  const handleSelectCountryCode = ({
    label,
    value,
  }: (typeof COUNTRY_CODE_OPTIONS)[0]) => {
    setCountryCode({ label, value });
    countryCodeValue(value);
    setShowCountryCodeModal(false);
  };

  return (
    <View className={`${otherStyles}`}>
      {title && (
        <Text
          accessibilityLabel="title"
          className="text-base text-white font-jostMedium mb-3">
          {title}
        </Text>
      )}

      <View
        className={`w-full bg-white px-3 py-3 rounded-input flex flex-row items-center ${readonly ? "opacity-70" : ""}`}>
        <TouchableOpacity
          accessibilityLabel="button"
          disabled={readonly}
          onPress={() => setShowCountryCodeModal(true)}
          className="pr-3">
          <View className="flex flex-row items-center">
            <Text className="text-primary font-jostRegular text-base">
              {countryCode.label}
            </Text>
            <Icon
              name="ChevronDown"
              color={colorPalette.primary.DEFAULT}
              size={screenSize.md}
            />
          </View>
        </TouchableOpacity>
        <View className="w-[1px] h-3/4 bg-primary mr-3" />
        <TextInput
          className="flex-1 text-primary text-base font-jostRegular"
          value={value}
          readOnly={readonly}
          placeholder={placeholder}
          placeholderTextColor={colorPalette.gray.DEFAULT}
          onChangeText={handleChangeText}
          keyboardType="numeric"
          maxLength={15}
          selectionColor={colorPalette.primary[200]}
          cursorColor={colorPalette.white.DEFAULT}
          inputMode="numeric"
          accessibilityLabel="input"
          {...props}
        />
      </View>

      {isError && (
        <View className="mt-2" accessibilityLabel="error-text">
          {isErrorText?.map((text, index) => (
            <Text key={index} className="text-red-500 text-xs">
              {text}
            </Text>
          ))}
        </View>
      )}

      <Modal
        accessibilityLabel="modal"
        animationType="slide"
        transparent
        visible={showCountryCodeModal}
        presentationStyle="overFullScreen"
        onRequestClose={() => setShowCountryCodeModal(false)}
        className="border-b border-gray">
        <SafeAreaView className="flex-1 justify-center items-center">
          <View
            className="bg-white w-full rounded-xl mt-[100%]"
            style={{
              shadowColor: colorPalette.black[100],
              shadowOffset: {
                width: 0,
                height: 1,
              },
              shadowOpacity: 0.25,
              shadowRadius: 3.84,
              elevation: 5,
            }}>
            <View className="border-b border-gray">
              <Text className="text-center text-primary font-jostMedium text-base py-3">
                Select country code
              </Text>
              <TouchableOpacity
                accessibilityLabel="close-button"
                onPress={() => setShowCountryCodeModal(false)}
                className="absolute top-4 right-3">
                <Icon
                  name="X"
                  color={colorPalette.black[100]}
                  size={screenSize.md}
                />
              </TouchableOpacity>
            </View>
            <ScrollView
              overScrollMode="never"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                paddingBottom: screenSize.md,
              }}>
              {COUNTRY_CODE_OPTIONS.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  accessibilityLabel="country-code-option"
                  onPress={() => handleSelectCountryCode(option)}
                  className="py-3 px-4 flex flex-row items-center justify-between">
                  <Text className="text-black font-jostRegular text-base">
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
};

export default PhoneNumberInput;
