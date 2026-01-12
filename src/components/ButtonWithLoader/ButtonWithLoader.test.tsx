import { render, screen } from "@testing-library/react";
import React from "react";
import { IntlProvider } from "react-intl";

import { ButtonWithLoader } from "./ButtonWithLoader";

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <IntlProvider locale="en">{children}</IntlProvider>
);

describe("ButtonWithLoader", () => {
  it("should render button with children text", () => {
    render(
      <Wrapper>
        <ButtonWithLoader transitionState="default">Save Changes</ButtonWithLoader>
      </Wrapper>,
    );

    expect(screen.getByText("Save Changes")).toBeInTheDocument();
  });

  it("should show spinner when loading", () => {
    render(
      <Wrapper>
        <ButtonWithLoader transitionState="loading">Save</ButtonWithLoader>
      </Wrapper>,
    );

    expect(screen.getByTestId("button-progress")).toBeInTheDocument();
  });

  it("should not show spinner when not loading", () => {
    render(
      <Wrapper>
        <ButtonWithLoader transitionState="default">Save</ButtonWithLoader>
      </Wrapper>,
    );

    expect(screen.queryByTestId("button-progress")).not.toBeInTheDocument();
  });

  it("should be disabled when loading", () => {
    render(
      <Wrapper>
        <ButtonWithLoader transitionState="loading">Save</ButtonWithLoader>
      </Wrapper>,
    );

    const button = screen.getByRole("button");

    expect(button).toBeDisabled();
  });

  it("should be disabled when disabled prop is true", () => {
    render(
      <Wrapper>
        <ButtonWithLoader transitionState="default" disabled>
          Save
        </ButtonWithLoader>
      </Wrapper>,
    );

    const button = screen.getByRole("button");

    expect(button).toBeDisabled();
  });

  it("should not be disabled when not loading and disabled is false", () => {
    render(
      <Wrapper>
        <ButtonWithLoader transitionState="default" disabled={false}>
          Save
        </ButtonWithLoader>
      </Wrapper>,
    );

    const button = screen.getByRole("button");

    expect(button).not.toBeDisabled();
  });

  it("should call onClick when not loading", () => {
    const handleClick = jest.fn();

    render(
      <Wrapper>
        <ButtonWithLoader transitionState="default" onClick={handleClick}>
          Save
        </ButtonWithLoader>
      </Wrapper>,
    );

    const button = screen.getByRole("button");

    button.click();

    expect(handleClick).toHaveBeenCalled();
  });

  it("should not call onClick when loading", () => {
    const handleClick = jest.fn();

    render(
      <Wrapper>
        <ButtonWithLoader transitionState="loading" onClick={handleClick}>
          Save
        </ButtonWithLoader>
      </Wrapper>,
    );

    const button = screen.getByRole("button");

    button.click();

    expect(handleClick).not.toHaveBeenCalled();
  });

  it("should set data-test-state to loading when loading", () => {
    render(
      <Wrapper>
        <ButtonWithLoader transitionState="loading">Save</ButtonWithLoader>
      </Wrapper>,
    );

    const button = screen.getByRole("button");

    expect(button).toHaveAttribute("data-test-state", "loading");
  });

  it("should set data-test-state to default when not loading", () => {
    render(
      <Wrapper>
        <ButtonWithLoader transitionState="default">Save</ButtonWithLoader>
      </Wrapper>,
    );

    const button = screen.getByRole("button");

    expect(button).toHaveAttribute("data-test-state", "default");
  });

  it("should use default save text when no children provided", () => {
    render(
      <Wrapper>
        <ButtonWithLoader transitionState="default" />
      </Wrapper>,
    );

    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("should pass through other button props", () => {
    render(
      <Wrapper>
        <ButtonWithLoader transitionState="default" variant="primary" size="large">
          Save
        </ButtonWithLoader>
      </Wrapper>,
    );

    const button = screen.getByRole("button");

    expect(button).toBeInTheDocument();
  });
});
