import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { IntlProvider } from "react-intl";

import { ButtonWithLoader } from "./ButtonWithLoader";

describe("ButtonWithLoader", () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <IntlProvider locale="en" messages={{}}>
      {children}
    </IntlProvider>
  );

  describe("loading state", () => {
    it("should display spinner when transitionState is loading", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="loading">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("button-progress")).toBeInTheDocument();
    });

    it("should set data-test-state to loading when transitionState is loading", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="loading">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      const button = screen.getByRole("button");

      expect(button).toHaveAttribute("data-test-state", "loading");
    });

    it("should disable button when transitionState is loading", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="loading">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).toBeDisabled();
    });

    it("should not call onClick when transitionState is loading", async () => {
      // Arrange
      const handleClick = jest.fn();

      render(
        <ButtonWithLoader transitionState="loading" onClick={handleClick}>
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act
      await userEvent.click(screen.getByRole("button"));

      // Assert
      expect(handleClick).not.toHaveBeenCalled();
    });

    it("should render text content when loading", () => {
        // Arrange & Act
        render(
            <ButtonWithLoader transitionState="loading">
            Save
            </ButtonWithLoader>,
            { wrapper },
        );

        // Assert
        // Text is still in DOM, just visually hidden via CSS
        expect(screen.getByText("Save")).toBeInTheDocument();
        expect(screen.getByTestId("button-progress")).toBeInTheDocument();
    });
  });

  describe("default state", () => {
    it("should not display spinner when transitionState is default", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.queryByTestId("button-progress")).not.toBeInTheDocument();
    });

    it("should set data-test-state to default when transitionState is default", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      const button = screen.getByRole("button");

      expect(button).toHaveAttribute("data-test-state", "default");
    });

    it("should not disable button when transitionState is default", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).not.toBeDisabled();
    });

    it("should call onClick when transitionState is default", async () => {
      // Arrange
      const handleClick = jest.fn();

      render(
        <ButtonWithLoader transitionState="default" onClick={handleClick}>
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act
      await userEvent.click(screen.getByRole("button"));

      // Assert
      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it("should show button text when not loading", () => {
        // Arrange & Act
        render(
            <ButtonWithLoader transitionState="default">
            Save
            </ButtonWithLoader>,
            { wrapper },
        );

        // Assert
        expect(screen.getByText("Save")).toBeInTheDocument();
        expect(screen.getByText("Save")).toBeVisible();
        expect(screen.queryByTestId("button-progress")).not.toBeInTheDocument();
    });
  });

  describe("success state", () => {
    it("should not display spinner when transitionState is success", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="success">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.queryByTestId("button-progress")).not.toBeInTheDocument();
    });

    it("should set data-test-state to default when transitionState is success", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="success">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      const button = screen.getByRole("button");

      expect(button).toHaveAttribute("data-test-state", "default");
    });

    it("should not disable button when transitionState is success", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="success">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).not.toBeDisabled();
    });
  });

  describe("error state", () => {
    it("should not display spinner when transitionState is error", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="error">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.queryByTestId("button-progress")).not.toBeInTheDocument();
    });

    it("should set data-test-state to default when transitionState is error", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="error">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      const button = screen.getByRole("button");

      expect(button).toHaveAttribute("data-test-state", "default");
    });

    it("should not disable button when transitionState is error", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="error">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).not.toBeDisabled();
    });
  });

  describe("disabled prop", () => {
    it("should disable button when disabled prop is true", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default" disabled>
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).toBeDisabled();
    });

    it("should not call onClick when disabled is true", async () => {
      // Arrange
      const handleClick = jest.fn();

      render(
        <ButtonWithLoader transitionState="default" disabled onClick={handleClick}>
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act
      await userEvent.click(screen.getByRole("button"));

      // Assert
      expect(handleClick).not.toHaveBeenCalled();
    });

    it("should keep button disabled when loading and disabled props are both true", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="loading" disabled>
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).toBeDisabled();
    });

    it("should not disable button when disabled is false", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default" disabled={false}>
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).not.toBeDisabled();
    });
  });

  describe("children content", () => {
    it("should render children text", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          Custom Button Text
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByText("Custom Button Text")).toBeInTheDocument();
    });

    it("should render children with JSX elements", () => {
        // Arrange & Act
        render(
            <ButtonWithLoader transitionState="default">
            <span data-test-id="custom-icon">🔒</span> Secure Save
            </ButtonWithLoader>,
            { wrapper },
        );

        // Assert
        expect(screen.getByTestId("custom-icon")).toBeInTheDocument();
        expect(screen.getByText(/Secure Save/)).toBeInTheDocument();
    });

    it("should use default intl message when children is not provided", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default" />,
        { wrapper },
      );

      // Assert
      // Default message from buttonMessages.save (usually "Save")
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should render empty string children", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          {""}
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should render multiple children", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          <span>Part 1</span>
          <span>Part 2</span>
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByText("Part 1")).toBeInTheDocument();
      expect(screen.getByText("Part 2")).toBeInTheDocument();
    });
  });

  describe("onClick handler", () => {
    it("should call onClick with event when clicked", async () => {
      // Arrange
      const handleClick = jest.fn();

      render(
        <ButtonWithLoader transitionState="default" onClick={handleClick}>
          Click me
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act
      await userEvent.click(screen.getByRole("button"));

      // Assert
      expect(handleClick).toHaveBeenCalledTimes(1);
      expect(handleClick).toHaveBeenCalledWith(expect.any(Object));
    });

    it("should work without onClick handler", async () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          Click me
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      await userEvent.click(screen.getByRole("button"));
      // Should not throw error
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should call onClick multiple times", async () => {
      // Arrange
      const handleClick = jest.fn();

      render(
        <ButtonWithLoader transitionState="default" onClick={handleClick}>
          Click me
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act
      await userEvent.click(screen.getByRole("button"));
      await userEvent.click(screen.getByRole("button"));
      await userEvent.click(screen.getByRole("button"));

      // Assert
      expect(handleClick).toHaveBeenCalledTimes(3);
    });
  });

  describe("ButtonProps spread", () => {
    it("should pass through variant prop", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default" variant="primary">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should pass through size prop", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default" size="large">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should pass through type prop", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default" type="submit">
          Submit
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      const button = screen.getByRole("button");

      expect(button).toHaveAttribute("type", "submit");
    });

    it("should pass through data-test-id prop", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default" data-test-id="custom-button">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("custom-button")).toBeInTheDocument();
    });

    it("should pass through className prop", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default" className="custom-class">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      const button = screen.getByRole("button");

      expect(button).toHaveClass("custom-class");
    });

    it("should pass through aria-label prop", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default" aria-label="Save changes">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByLabelText("Save changes")).toBeInTheDocument();
    });
  });

  describe("transition state changes", () => {
    it("should change from default to loading", () => {
      // Arrange
      const { rerender } = render(
        <ButtonWithLoader transitionState="default">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act
      rerender(
        <ButtonWithLoader transitionState="loading">
          Save
        </ButtonWithLoader>,
      );

      // Assert
      expect(screen.getByTestId("button-progress")).toBeInTheDocument();
      expect(screen.getByRole("button")).toBeDisabled();
    });

    it("should change from loading to success", () => {
      // Arrange
      const { rerender } = render(
        <ButtonWithLoader transitionState="loading">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act
      rerender(
        <ButtonWithLoader transitionState="success">
          Save
        </ButtonWithLoader>,
      );

      // Assert
      expect(screen.queryByTestId("button-progress")).not.toBeInTheDocument();
      expect(screen.getByRole("button")).not.toBeDisabled();
    });

    it("should change from loading to error", () => {
      // Arrange
      const { rerender } = render(
        <ButtonWithLoader transitionState="loading">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act
      rerender(
        <ButtonWithLoader transitionState="error">
          Save
        </ButtonWithLoader>,
      );

      // Assert
      expect(screen.queryByTestId("button-progress")).not.toBeInTheDocument();
      expect(screen.getByRole("button")).not.toBeDisabled();
    });
  });

  describe("edge cases", () => {
    it("should handle null children", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          {null}
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should handle undefined children", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          {undefined}
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should handle boolean children", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          {false}
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).toBeInTheDocument();
    });

    it("should handle numeric children", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          {42}
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByText("42")).toBeInTheDocument();
    });

    it("should handle array of children", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          {["Save", " ", "Changes"]}
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByText(/Save Changes/)).toBeInTheDocument();
    });
  });

  describe("accessibility", () => {
    it("should be keyboard accessible when not loading", async () => {
      // Arrange
      const handleClick = jest.fn();

      render(
        <ButtonWithLoader transitionState="default" onClick={handleClick}>
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act
      const button = screen.getByRole("button");

      button.focus();
      await userEvent.keyboard("{Enter}");

      // Assert
      expect(handleClick).toHaveBeenCalled();
    });

    it("should not be keyboard accessible when loading", async () => {
      // Arrange
      const handleClick = jest.fn();

      render(
        <ButtonWithLoader transitionState="loading" onClick={handleClick}>
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act
      const button = screen.getByRole("button");

      button.focus();
      await userEvent.keyboard("{Enter}");

      // Assert
      expect(handleClick).not.toHaveBeenCalled();
    });

    it("should have proper button role", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          Save
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("button")).toBeInTheDocument();
    });
  });

  describe("intl integration", () => {
    it("should use intl when no children provided", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default" />,
        { wrapper },
      );

      // Assert
      const button = screen.getByRole("button");

      expect(button).toBeInTheDocument();
      // The button should have text from intl.formatMessage(buttonMessages.save)
    });

    it("should prefer children over intl default", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          Custom Text
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByText("Custom Text")).toBeInTheDocument();
    });
  });

  describe("real-world scenarios", () => {
    it("should handle form submission flow", async () => {
      // Arrange
      const handleSubmit = jest.fn();
      const { rerender } = render(
        <ButtonWithLoader transitionState="default" onClick={handleSubmit} type="submit">
          Submit Form
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act - Click to submit
      await userEvent.click(screen.getByRole("button"));
      expect(handleSubmit).toHaveBeenCalledTimes(1);

      // Act - Change to loading
      rerender(
        <ButtonWithLoader transitionState="loading" onClick={handleSubmit} type="submit">
          Submit Form
        </ButtonWithLoader>,
      );

      // Assert - Button is disabled during submission
      expect(screen.getByRole("button")).toBeDisabled();
      expect(screen.getByTestId("button-progress")).toBeInTheDocument();

      // Act - Try to click again (should not work)
      await userEvent.click(screen.getByRole("button"));
      expect(handleSubmit).toHaveBeenCalledTimes(1); // Still 1, not called again

      // Act - Change to success
      rerender(
        <ButtonWithLoader transitionState="success" onClick={handleSubmit} type="submit">
          Submit Form
        </ButtonWithLoader>,
      );

      // Assert - Button is enabled again
      expect(screen.getByRole("button")).not.toBeDisabled();
      expect(screen.queryByTestId("button-progress")).not.toBeInTheDocument();
    });

    it("should handle save button with icon", () => {
      // Arrange & Act
      render(
        <ButtonWithLoader transitionState="default">
          💾 Save Changes
        </ButtonWithLoader>,
        { wrapper },
      );

      // Assert
      expect(screen.getByText(/💾 Save Changes/)).toBeInTheDocument();
    });

    it("should handle delete confirmation button", async () => {
      // Arrange
      const handleDelete = jest.fn();

      render(
        <ButtonWithLoader 
          transitionState="default" 
          onClick={handleDelete}
          variant="error"
        >
          🗑️ Delete
        </ButtonWithLoader>,
        { wrapper },
      );

      // Act
      await userEvent.click(screen.getByRole("button"));

      // Assert
      expect(handleDelete).toHaveBeenCalledTimes(1);
    });
  });
});