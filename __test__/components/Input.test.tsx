import Input, { InputProps } from "@/components/Input";
import { render, screen, fireEvent } from "@testing-library/react-native";

describe("Input component", () => {
  const setup = (props: Partial<InputProps> = {}) => {
    render(
      <Input
        title="Title"
        placeholder="Placeholder"
        handleChangeText={() => {}}
        {...props}
      />
    );

    return {
      title: screen.queryByLabelText("title"),
      input: screen.getByLabelText("input"),
      togglePassword: screen.queryByLabelText("toggle-password"),
      errorText: screen.queryByLabelText("error-text"),
    };
  };

  it("should render the title", () => {
    const { title } = setup({ title: "Email" });

    expect(title).toHaveTextContent("Email");
  });

  it("should render the error text when 'isError' is true and 'isErrorText' is provided", () => {
    setup({ isError: true, isErrorText: ["Email is required"] });

    expect(screen.getByText("Email is required")).toBeTruthy();
  });

  it("should not render error text when 'isError' is false", () => {
    const { errorText } = setup();

    expect(errorText).toBeNull();
  });

  it("should render the toggle password option when the title is 'Password'", () => {
    const { togglePassword } = setup({ title: "Password" });

    expect(togglePassword).toBeTruthy();
  });

  it("should not render the toggle password option when the title is not 'Password'", () => {
    const { togglePassword } = setup({ title: "Title" });

    expect(togglePassword).toBeNull();
  });

  it("should fires handleChangeText callback when text changes", () => {
    const handleChangeTextMock = jest.fn();
    const { input } = setup({ handleChangeText: handleChangeTextMock });

    fireEvent.changeText(input, "new value");

    expect(handleChangeTextMock).toHaveBeenCalledWith("new value");
  });
});
