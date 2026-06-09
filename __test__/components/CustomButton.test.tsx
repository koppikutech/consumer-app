import CustomButton, { CustomButtonProps } from "@/components/CustomButton";
import useColorPalette from "@/hooks/useColorPalette";
import { render, screen, fireEvent } from "@testing-library/react-native";

describe("CustomButton component", () => {
  const colorPalette = useColorPalette();

  const setup = (props: Partial<CustomButtonProps> = {}) => {
    render(<CustomButton title="Title" handlePress={() => {}} {...props} />);

    return {
      button: screen.getByLabelText("button"),
    };
  };

  it("should renders the button with the title", () => {
    const { button } = setup({ title: "Submit" });

    expect(button).toHaveTextContent("Submit");
  });

  it("should fires onPress callback when the button is pressed", () => {
    const onPressMock = jest.fn();
    const { button } = setup({ handlePress: onPressMock });

    fireEvent.press(button);

    expect(onPressMock).toHaveBeenCalled();
  });

  it("should not fire handlePress callback when button is disabled", () => {
    const handlePressMock = jest.fn();
    const { button } = setup({
      handlePress: handlePressMock,
      isDisabled: true,
    });

    fireEvent.press(button);

    expect(handlePressMock).not.toHaveBeenCalled();
  });

  it("should apply reduced opacity when the button is disabled", () => {
    const { button } = setup({ isDisabled: true });

    expect(button).toBeDisabled();
    expect(button).toHaveStyle({ opacity: 0.5 });
  });

  it("should apply outlined button variant styles when the variant is 'outlined'", () => {
    const { button } = setup({ variant: "outlined" });

    expect(button).not.toHaveStyle({
      backgroundColor: colorPalette.primary.DEFAULT,
    });

    expect(button).toHaveStyle({
      borderTopColor: colorPalette.primary.DEFAULT,
      borderRightColor: colorPalette.primary.DEFAULT,
      borderBottomColor: colorPalette.primary.DEFAULT,
      borderLeftColor: colorPalette.primary.DEFAULT,
      borderTopWidth: 1,
      borderRightWidth: 1,
      borderBottomWidth: 1,
      borderLeftWidth: 1,
    });
  });

  it("should apply text button variant styles when the variant is 'text'", () => {
    const { button } = setup({ variant: "text" });

    expect(button).not.toHaveStyle({
      backgroundColor: colorPalette.primary.DEFAULT,
      borderTopColor: colorPalette.primary.DEFAULT,
      borderRightColor: colorPalette.primary.DEFAULT,
      borderBottomColor: colorPalette.primary.DEFAULT,
      borderLeftColor: colorPalette.primary.DEFAULT,
      borderTopWidth: 1,
      borderRightWidth: 1,
      borderBottomWidth: 1,
      borderLeftWidth: 1,
    });
  });
});
