import { ButtonWithLoader } from "@dashboard/components/ButtonWithLoader/ButtonWithLoader";
import { buttonMessages } from "@dashboard/intl";
import { fireEvent,render, screen } from "@testing-library/react";
import React from "react";
import { useIntl } from "react-intl";

jest.mock("react-intl", () => {
  const actualIntl = jest.requireActual("react-intl") as typeof import("react-intl");

  return {
    __esModule: true,
    ...actualIntl,
    useIntl: jest.fn(),
  };
});

const mockedUseIntl = useIntl as jest.MockedFunction<typeof useIntl>;

describe("ButtonWithLoader", () => {
  beforeEach(() => {
    mockedUseIntl.mockReturnValue({
      formatMessage: ({ defaultMessage }: any) => defaultMessage,
    } as any);
  });

  it("calls onClick when not loading and not disabled", () => {
    const onClick = jest.fn();

    render(
      <ButtonWithLoader transitionState="default" onClick={onClick}>
        Click me
      </ButtonWithLoader>,
    );

    fireEvent.click(screen.getByText("Click me"));

    expect(onClick).toHaveBeenCalled();
  });

  it("disables button and hides label when loading", () => {
    const onClick = jest.fn();

    render(
      <ButtonWithLoader transitionState="loading" onClick={onClick} />,
    );

    const button = screen.getByRole("button");

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("data-test-state", "loading");
    expect(screen.getByTestId("button-progress")).toBeInTheDocument();
  });

  it("uses default save label when no children are provided", () => {
    mockedUseIntl.mockReturnValueOnce({
      formatMessage: (msg: any) =>
        msg === buttonMessages.save ? "Save" : msg.defaultMessage,
    } as any);

    render(<ButtonWithLoader transitionState="default" onClick={jest.fn()} />);

    expect(screen.getByText("Save")).toBeInTheDocument();
  });
});
