import PhoneNumberInput, {
  PhoneNumberInputProps,
} from "@/components/PhoneNumberInput";
import useColorPalette from "@/hooks/useColorPalette";
import { fireEvent, screen, render } from "@testing-library/react-native";

describe("PhoneNumberInput", () => {
  const colorPalette = useColorPalette();

  const setup = (props: Partial<PhoneNumberInputProps> = {}) => {
    render(
      <PhoneNumberInput
        title="Title"
        value=""
        countryCodeValue={() => {}}
        placeholder="Placeholder"
        handleChangeText={() => {}}
        {...props}
      />
    );

    return {
      title: screen.queryByLabelText("title"),
      button: screen.getByLabelText("button"),
      input: screen.getByLabelText("input"),
      errorText: screen.queryByLabelText("error-text"),
      modal: screen.queryByLabelText("modal"),
    };
  };

  it("should render the title", () => {
    const { title } = setup({ title: "Phone Number" });

    expect(title).toHaveTextContent("Phone Number");
  });

  it("should render the error text when 'isError' is true and 'isErrorText' is provided", () => {
    setup({ isError: true, isErrorText: ["Phone number is required"] });

    expect(screen.getByText("Phone number is required")).toBeTruthy();
  });

  it("should not render error text when 'isError' is false", () => {
    const { errorText } = setup();

    expect(errorText).toBeNull();
  });

  it("should render the country code button", () => {
    const { button } = setup();

    expect(button).toBeTruthy();
  });

  it("should open the modal when the country code button is pressed", () => {
    const { button } = setup();

    fireEvent.press(button);
    const modal = screen.getByLabelText("modal");

    expect(modal).toBeTruthy();
  });

  it("should call 'countryCodeValue' with the selected country code", () => {
    const countryCodeValueMock = jest.fn();
    const { button } = setup({ countryCodeValue: countryCodeValueMock });

    fireEvent.press(button);
    const countryCodeOption = screen.getAllByLabelText("country-code-option");
    fireEvent.press(countryCodeOption[0]);

    expect(countryCodeValueMock).toHaveBeenCalled();
  });

  it("should close the modal when a country code is selected", () => {
    const { button, modal } = setup();

    fireEvent.press(button);
    const countryCodeOption = screen.getAllByLabelText("country-code-option");
    fireEvent.press(countryCodeOption[0]);

    expect(modal).not.toBeVisible();
  });

  it("should update the input value when typing", () => {
    const handleChangeTextMock = jest.fn();
    const { input } = setup({ handleChangeText: handleChangeTextMock });

    fireEvent.changeText(input, "1234567890");

    expect(handleChangeTextMock).toHaveBeenCalledWith("1234567890");
  });
});
