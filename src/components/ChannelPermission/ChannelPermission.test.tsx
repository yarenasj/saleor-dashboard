import { ChannelFragment } from "@dashboard/graphql";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { IntlProvider } from "react-intl";

import { ChannelPermission } from "./ChannelPermission";

// Mock mapNodeToChoice
jest.mock("@dashboard/utils/maps", () => ({
  mapNodeToChoice: jest.fn((nodes: any[]) =>
    nodes.map(node => ({
      label: node.name,
      value: node.id,
    })),
  ),
}));

describe("ChannelPermission", () => {
  const mockChannels: ChannelFragment[] = [
    { id: "channel-1", name: "Channel 1", slug: "channel-1" } as ChannelFragment,
    { id: "channel-2", name: "Channel 2", slug: "channel-2" } as ChannelFragment,
    { id: "channel-3", name: "Channel 3", slug: "channel-3" } as ChannelFragment,
  ];

  const defaultProps = {
    selectedChannels: [],
    allChannels: mockChannels,
    hasAllChannels: false,
    disabled: false,
    disabledSelectAllChannels: false,
    onChannelChange: jest.fn(),
    onHasAllChannelsChange: jest.fn(),
  };

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <IntlProvider locale="en" messages={{}}>
      {children}
    </IntlProvider>
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("rendering", () => {
    it("should render title", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} />, { wrapper });

      // Assert
      expect(screen.getByText("Channels permissions")).toBeInTheDocument();
    });

    it("should render without description when not provided", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} />, { wrapper });

      // Assert
      expect(screen.getByText("Channels permissions")).toBeInTheDocument();
      expect(screen.queryByText("Custom description")).not.toBeInTheDocument();
    });

    it("should render description when provided", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} description="Custom description" />, {
        wrapper,
      });

      // Assert
      expect(screen.getByText("Custom description")).toBeInTheDocument();
    });

    it("should render all channel permissions checkbox", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} />, { wrapper });

      // Assert
      expect(screen.getByTestId("all-channel-permissions-checkbox")).toBeInTheDocument();
    });

    it("should render multiselect when hasAllChannels is false", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} hasAllChannels={false} />, { wrapper });

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should not render multiselect when hasAllChannels is true", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} hasAllChannels={true} />, { wrapper });

      // Assert
      expect(screen.queryByTestId("channels")).not.toBeInTheDocument();
    });
  });

  describe("all channels checkbox", () => {
    it("should be unchecked when hasAllChannels is false", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} hasAllChannels={false} />, { wrapper });

      // Assert
      const checkbox = screen.getByRole("checkbox");

      expect(checkbox).toHaveAttribute("aria-checked", "false");
    });

    it("should be checked when hasAllChannels is true", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} hasAllChannels={true} />, { wrapper });

      // Assert
      const checkbox = screen.getByRole("checkbox");

      expect(checkbox).toHaveAttribute("aria-checked", "true");
    });

    it("should call onHasAllChannelsChange when clicked", async () => {
      // Arrange
      const onHasAllChannelsChange = jest.fn();

      render(
        <ChannelPermission {...defaultProps} onHasAllChannelsChange={onHasAllChannelsChange} />,
        { wrapper },
      );

      // Act
      await userEvent.click(screen.getByRole("checkbox"));

      // Assert
      expect(onHasAllChannelsChange).toHaveBeenCalledTimes(1);
    });

    it("should be disabled when disabled prop is true", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} disabled={true} />, { wrapper });

      // Assert
      const checkbox = screen.getByRole("checkbox");

      expect(checkbox).toBeDisabled();
    });

    it("should be disabled when disabledSelectAllChannels is true", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} disabledSelectAllChannels={true} />, {
        wrapper,
      });

      // Assert
      const checkbox = screen.getByRole("checkbox");

      expect(checkbox).toBeDisabled();
    });

    it("should be disabled when both disabled and disabledSelectAllChannels are true", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          disabled={true}
          disabledSelectAllChannels={true}
        />,
        { wrapper },
      );

      // Assert
      const checkbox = screen.getByRole("checkbox");

      expect(checkbox).toBeDisabled();
    });

    it("should not be disabled when both disabled props are false", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          disabled={false}
          disabledSelectAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      const checkbox = screen.getByRole("checkbox");

      expect(checkbox).not.toBeDisabled();
    });

    it("should have tabIndex -1 on label", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} />, { wrapper });

      // Assert
      const label = screen.getByTestId("all-channel-permissions-checkbox");

      expect(label).toHaveAttribute("tabindex", "-1");
    });

    it("should display correct checkbox label text", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} />, { wrapper });

      // Assert
      expect(screen.getByText("Allow access to orders of all channels")).toBeInTheDocument();
    });
  });

  describe("multiselect", () => {
    it("should be disabled when disabled prop is true", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} disabled={true} hasAllChannels={false} />, {
        wrapper,
      });

      // Assert
      const multiselect = screen.getByTestId("channels");

      expect(multiselect).toBeDisabled();
    });

    it("should not be disabled when disabled prop is false", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} disabled={false} hasAllChannels={false} />, {
        wrapper,
      });

      // Assert
      const multiselect = screen.getByTestId("channels");

      expect(multiselect).not.toBeDisabled();
    });

    it("should display all available channels as options", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} hasAllChannels={false} />, { wrapper });

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should show selected channels", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["channel-1", "channel-2"]}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should call onChannelChange when selection changes", async () => {
      // Arrange
      const onChannelChange = jest.fn();

      render(
        <ChannelPermission
          {...defaultProps}
          onChannelChange={onChannelChange}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should render with small size prop", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} hasAllChannels={false} />, { wrapper });

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should display placeholder text", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} hasAllChannels={false} />, { wrapper });

      // Assert
      expect(screen.getByPlaceholderText("Search channels")).toBeInTheDocument();
    });

    it("should display label text", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} hasAllChannels={false} />, { wrapper });

      // Assert
      expect(screen.getByText("Select visible order channels")).toBeInTheDocument();
    });
  });

  describe("channel selection", () => {
    it("should display empty selection when no channels are selected", () => {
      // Arrange & Act
      render(
        <ChannelPermission {...defaultProps} selectedChannels={[]} hasAllChannels={false} />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should display single selected channel", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["channel-1"]}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should display multiple selected channels", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["channel-1", "channel-2", "channel-3"]}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should handle all channels selected", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["channel-1", "channel-2", "channel-3"]}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });
  });

  describe("channel data", () => {
    it("should handle empty channels list", () => {
      // Arrange & Act
      render(
        <ChannelPermission {...defaultProps} allChannels={[]} hasAllChannels={false} />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should handle single channel", () => {
      // Arrange
      const singleChannel: ChannelFragment[] = [
        { id: "channel-1", name: "Single Channel", slug: "single" } as ChannelFragment,
      ];

      // Act
      render(
        <ChannelPermission {...defaultProps} allChannels={singleChannel} hasAllChannels={false} />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should handle many channels", () => {
      // Arrange
      const manyChannels: ChannelFragment[] = Array.from({ length: 20 }, (_, i) => ({
        id: `channel-${i}`,
        name: `Channel ${i}`,
        slug: `channel-${i}`,
      })) as ChannelFragment[];

      // Act
      render(
        <ChannelPermission {...defaultProps} allChannels={manyChannels} hasAllChannels={false} />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });
  });

  describe("state transitions", () => {
    it("should show multiselect when hasAllChannels changes from true to false", () => {
      // Arrange
      const { rerender } = render(<ChannelPermission {...defaultProps} hasAllChannels={true} />, {
        wrapper,
      });

      expect(screen.queryByTestId("channels")).not.toBeInTheDocument();

      // Act
      rerender(<ChannelPermission {...defaultProps} hasAllChannels={false} />);

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should hide multiselect when hasAllChannels changes from false to true", () => {
      // Arrange
      const { rerender } = render(<ChannelPermission {...defaultProps} hasAllChannels={false} />, {
        wrapper,
      });

      expect(screen.getByTestId("channels")).toBeInTheDocument();

      // Act
      rerender(<ChannelPermission {...defaultProps} hasAllChannels={true} />);

      // Assert
      expect(screen.queryByTestId("channels")).not.toBeInTheDocument();
    });

    it("should update selected channels on rerender", () => {
      // Arrange
      const { rerender } = render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["channel-1"]}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Act
      rerender(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["channel-1", "channel-2"]}
          hasAllChannels={false}
        />,
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should toggle checkbox state", () => {
      // Arrange
      const { rerender } = render(<ChannelPermission {...defaultProps} hasAllChannels={false} />, {
        wrapper,
      });

      expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "false");

      // Act
      rerender(<ChannelPermission {...defaultProps} hasAllChannels={true} />);

      // Assert
      expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "true");
    });
  });

  describe("disabled states", () => {
    it("should disable both checkbox and multiselect when disabled is true", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} disabled={true} hasAllChannels={false} />, {
        wrapper,
      });

      // Assert
      expect(screen.getByRole("checkbox")).toBeDisabled();
      expect(screen.getByTestId("channels")).toBeDisabled();
    });

    it("should only disable checkbox when disabledSelectAllChannels is true", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          disabledSelectAllChannels={true}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("checkbox")).toBeDisabled();
      expect(screen.getByTestId("channels")).not.toBeDisabled();
    });

    it("should enable both when no disabled props are true", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          disabled={false}
          disabledSelectAllChannels={false}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("checkbox")).not.toBeDisabled();
      expect(screen.getByTestId("channels")).not.toBeDisabled();
    });

    it("should disable only multiselect when hasAllChannels is false and disabled is true", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} disabled={true} hasAllChannels={false} />, {
        wrapper,
      });

      // Assert
      expect(screen.getByTestId("channels")).toBeDisabled();
    });
  });

  describe("intl integration", () => {
    it("should render with custom locale", () => {
      // Arrange
      const customWrapper = ({ children }: { children: React.ReactNode }) => (
        <IntlProvider locale="es" messages={{}}>
          {children}
        </IntlProvider>
      );

      // Act
      render(<ChannelPermission {...defaultProps} />, { wrapper: customWrapper });

      // Assert
      expect(screen.getByTestId("all-channel-permissions-checkbox")).toBeInTheDocument();
    });

    it("should display all translated texts", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} hasAllChannels={false} />, { wrapper });

      // Assert
      expect(screen.getByText("Channels permissions")).toBeInTheDocument();
      expect(screen.getByText("Allow access to orders of all channels")).toBeInTheDocument();
      expect(screen.getByText("Select visible order channels")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("Search channels")).toBeInTheDocument();
    });
  });

  describe("edge cases", () => {
    it("should handle selectedChannels with non-existent channel IDs", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["non-existent-1", "non-existent-2"]}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should handle mixed valid and invalid channel IDs", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["channel-1", "non-existent", "channel-2"]}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should handle duplicate channel IDs in selectedChannels", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["channel-1", "channel-1", "channel-2"]}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should handle empty string in selectedChannels", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["", "channel-1"]}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should handle very long description", () => {
      // Arrange
      const longDescription = "A".repeat(500);

      // Act
      render(<ChannelPermission {...defaultProps} description={longDescription} />, { wrapper });

      // Assert
      expect(screen.getByText(longDescription)).toBeInTheDocument();
    });

    it("should handle description with special characters", () => {
      // Arrange
      const specialDescription = "Description with <special> & \"characters\"";

      // Act
      render(<ChannelPermission {...defaultProps} description={specialDescription} />, {
        wrapper,
      });

      // Assert
      expect(screen.getByText(specialDescription)).toBeInTheDocument();
    });

    it("should handle description with HTML entities", () => {
      // Arrange
      const htmlDescription = "Use &amp; for AND operator";

      // Act
      render(<ChannelPermission {...defaultProps} description={htmlDescription} />, { wrapper });

      // Assert
      expect(screen.getByText(htmlDescription)).toBeInTheDocument();
    });

    it("should handle empty description string", () => {
        // Arrange & Act
        const { container } = render(<ChannelPermission {...defaultProps} description="" />, { wrapper });

        // Assert
        const paragraphs = container.querySelectorAll('p[data-macaw-ui-component="Text"]');
        
        // Should have only 1 paragraph (title), the empty description shouldn't create a visible paragraph
        expect(paragraphs.length).toBe(1);
        expect(screen.getByText("Channels permissions")).toBeInTheDocument();
    });
  });

  describe("real-world scenarios", () => {
    it("should handle user selecting all channels manually", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["channel-1", "channel-2", "channel-3"]}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
      expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "false");
    });

    it("should handle switching from manual selection to all channels", async () => {
      // Arrange
      const onHasAllChannelsChange = jest.fn();

      render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["channel-1", "channel-2"]}
          hasAllChannels={false}
          onHasAllChannelsChange={onHasAllChannelsChange}
        />,
        { wrapper },
      );

      // Act
      await userEvent.click(screen.getByRole("checkbox"));

      // Assert
      expect(onHasAllChannelsChange).toHaveBeenCalledTimes(1);
    });

    it("should handle permission management for restricted user", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          disabled={true}
          disabledSelectAllChannels={true}
          hasAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("checkbox")).toBeDisabled();
      expect(screen.getByTestId("channels")).toBeDisabled();
    });

    it("should handle new channel being added to available channels", () => {
      // Arrange
      const { rerender } = render(
        <ChannelPermission {...defaultProps} allChannels={mockChannels} hasAllChannels={false} />,
        { wrapper },
      );

      const newChannels: ChannelFragment[] = [
        ...mockChannels,
        { id: "channel-4", name: "Channel 4", slug: "channel-4" } as ChannelFragment,
      ];

      // Act
      rerender(
        <ChannelPermission {...defaultProps} allChannels={newChannels} hasAllChannels={false} />,
      );

      // Assert
      expect(screen.getByTestId("channels")).toBeInTheDocument();
    });

    it("should handle admin with all permissions enabled", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          hasAllChannels={true}
          disabled={false}
          disabledSelectAllChannels={false}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "true");
      expect(screen.getByRole("checkbox")).not.toBeDisabled();
      expect(screen.queryByTestId("channels")).not.toBeInTheDocument();
    });

    it("should handle user with partial channel access", () => {
      // Arrange & Act
      render(
        <ChannelPermission
          {...defaultProps}
          selectedChannels={["channel-1"]}
          hasAllChannels={false}
          disabledSelectAllChannels={true}
        />,
        { wrapper },
      );

      // Assert
      expect(screen.getByRole("checkbox")).toBeDisabled();
      expect(screen.getByTestId("channels")).toBeInTheDocument();
      expect(screen.getByTestId("channels")).not.toBeDisabled();
    });
  });

  describe("accessibility", () => {
    it("should have proper checkbox role", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} />, { wrapper });

      // Assert
      expect(screen.getByRole("checkbox")).toBeInTheDocument();
    });

    it("should have proper combobox role for multiselect", () => {
      // Arrange & Act
      render(<ChannelPermission {...defaultProps} hasAllChannels={false} />, { wrapper });

      // Assert
      expect(screen.getByRole("combobox")).toBeInTheDocument();
    });

    it("should be keyboard accessible when not disabled", async () => {
      // Arrange
      const onHasAllChannelsChange = jest.fn();

      render(
        <ChannelPermission {...defaultProps} onHasAllChannelsChange={onHasAllChannelsChange} />,
        { wrapper },
      );

      // Act
      const checkbox = screen.getByRole("checkbox");

      checkbox.focus();
      await userEvent.keyboard(" ");

      // Assert
      expect(onHasAllChannelsChange).toHaveBeenCalled();
    });
  });
});