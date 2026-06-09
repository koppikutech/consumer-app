import { ActivityIndicator, Pressable, Text } from "react-native";

type ButtonVariant = "contained" | "outlined" | "text";

export type CustomButtonProps = {
  variant?: ButtonVariant;
  title: string;
  handlePress: () => void;
  containerStyles?: string;
  textStyles?: string;
  isDisabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isLoading?: boolean;
};

/**
 * Custom button component
 * @param variant - The variant of the button - contained, outlined, text
 * @param title - The title of the button
 * @param handlePress - The function to be called when the button is pressed
 * @param containerStyles - The styles for the button container
 * @param textStyles - The styles for the button text
 * @param isDisabled - The flag to disable the button
 * @param leftIcon - The left icon for the button
 * @param rightIcon - The right icon for the button
 * @param isLoading - The flag to show loading spinner
 * @returns The custom button component
 */
const CustomButton = ({
  variant = "contained",
  title,
  handlePress,
  containerStyles,
  textStyles,
  isDisabled = false,
  leftIcon,
  rightIcon,
  isLoading,
}: CustomButtonProps) => {
  const containedButtonVariantClasses = `${
    isDisabled ? "opacity-50" : "bg-primary"
  } rounded-button py-2 flex flex-row justify-center items-center`;
  const outlinedButtonVariantClasses = `border ${
    isDisabled ? "opacity-50" : "border-primary"
  } rounded-button py-2 flex flex-row justify-center items-center`;
  const textButtonVariantClasses =
    "py-2 flex flex-row justify-center items-center";

  const containedLabelClasses = "text-white font-normal text-xl";
  const outlinedLabelClasses = `${
    isDisabled ? "opacity-50" : "text-primary"
  } font-normal text-xl`;
  const textLabelClasses = `${
    isDisabled ? "opacity-50" : "text-primary"
  } font-normal text-xl`;

  const getButtonVariantClasses = () => {
    switch (variant) {
      case "contained":
        return containedButtonVariantClasses;
      case "outlined":
        return outlinedButtonVariantClasses;
      case "text":
        return textButtonVariantClasses;
      default:
        return containedButtonVariantClasses;
    }
  };

  const getLabelClasses = () => {
    switch (variant) {
      case "contained":
        return containedLabelClasses;
      case "outlined":
        return outlinedLabelClasses;
      case "text":
        return textLabelClasses;
      default:
        return containedLabelClasses;
    }
  };

  return (
    <Pressable
      accessibilityLabel="button"
      onPress={handlePress}
      className={`${getButtonVariantClasses()} ${containerStyles}`}
      disabled={isDisabled}>
      {isLoading && <ActivityIndicator color="white" className="mr-2" />}
      {leftIcon}
      <Text className={`${getLabelClasses()} ${textStyles}`}>{title}</Text>
      {rightIcon}
    </Pressable>
  );
};

export default CustomButton;
