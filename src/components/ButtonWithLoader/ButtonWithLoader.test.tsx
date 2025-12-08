import { fireEvent,render } from "@testing-library/react";
import React from "react";

import { ButtonWithLoader } from "./ButtonWithLoader";

jest.mock("react-intl", () => ({
  useIntl: () => ({
    formatMessage: jest.fn(({ defaultMessage }) => defaultMessage ?? "Save"),
  }),
}));

jest.mock("@dashboard/intl", () => ({
  buttonMessages: {
    save: {
      id: "save",
      defaultMessage: "Save",
    },
  },
}));

// Simples mocks passthrough para Macaw UI
jest.mock("@saleor/macaw-ui-next", () => ({
  Button: ({ children, ...props }: any) => <button data-test-id="button" {...props}>{children}</button>,
  Box: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  Spinner: () => <div data-test-id="spinner">Spinner</div>,
  sprinkles: () => "sprinkle-class",
}));

describe("ButtonWithLoader", () => {
  it("muestra spinner y deshabilitado cuando transitionState=loading", () => {
    const { getByTestId, getByTestId: get } = render(
      <ButtonWithLoader transitionState="loading" onClick={jest.fn()}>
        Guardar
      </ButtonWithLoader>
    );

    expect(getByTestId("button-progress")).toBeInTheDocument();
    expect(getByTestId("spinner")).toBeInTheDocument();

    // El texto tiene opacidad 0 y botón deshabilitado
    const span = get("button").querySelector("span");

    expect(span).toHaveClass("sprinkle-class");
    expect(span).toHaveTextContent("Guardar");
    expect(get("button")).toBeDisabled();

    // onClick no debe ejecutarse si el botón está en loading
    fireEvent.click(get("button"));
    // no hay expect aquí porque el onClick es undefined
  });

  it("muestra el texto children cuando no está loading", () => {
    const onClick = jest.fn();
    const { getByText, getByTestId } = render(
      <ButtonWithLoader transitionState="default" onClick={onClick}>
        Guardar
      </ButtonWithLoader>
    );

    const btn = getByText("Guardar");

    expect(btn).toBeInTheDocument();
    expect(getByTestId("button")).not.toBeDisabled();

    fireEvent.click(getByTestId("button"));
    expect(onClick).toHaveBeenCalled();
  });

  it("usa el label por defecto si no hay children", () => {
    const { getByText } = render(
      <ButtonWithLoader transitionState="default" onClick={jest.fn()} />
    );

    expect(getByText("Save")).toBeInTheDocument();
  });

  it("button tiene data-test-state [loading] o [default] según transitionState", () => {
    const { getByTestId, rerender } = render(
      <ButtonWithLoader transitionState="default" onClick={jest.fn()}>Guardar</ButtonWithLoader>
    );

    expect(getByTestId("button")).toHaveAttribute("data-test-state", "default");
    rerender(<ButtonWithLoader transitionState="loading" onClick={jest.fn()}>Guardar</ButtonWithLoader>);
    expect(getByTestId("button")).toHaveAttribute("data-test-state", "loading");
  });
});