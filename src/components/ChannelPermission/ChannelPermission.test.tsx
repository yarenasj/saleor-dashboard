import { ChannelFragment } from "@dashboard/graphql";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { IntlProvider } from "react-intl";

import { ChannelPermission } from "./ChannelPermission";

const Wrapper = ({ children }: { children: React.ReactNode }) => (
  <IntlProvider locale="en">{children}</IntlProvider>
);

describe("ChannelPermission", () => {
  const mockChannels: ChannelFragment[] = [
    {
      id: "1",
      name: "Channel 1",
      slug: "channel-1",
      currencyCode: "USD",
      __typename: "Channel",
      isActive: true,
      defaultCountry: { code: "US", country: "United States", __typename: "CountryDisplay" },
      stockSettings: { allocationStrategy: "PRIORITIZE_SORTING_ORDER" as any, __typename: "StockSettings" },
    },
    {
      id: "2",
      name: "Channel 2",
      slug: "channel-2",
      currencyCode: "EUR",
      __typename: "Channel",
      isActive: true,
      defaultCountry: { code: "GB", country: "United Kingdom", __typename: "CountryDisplay" },
      stockSettings: { allocationStrategy: "PRIORITIZE_SORTING_ORDER" as any, __typename: "StockSettings" },
    },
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

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render channel permission title", () => {
    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} />
      </Wrapper>,
    );

    expect(screen.getByText("Channels permissions")).toBeInTheDocument();
  });

  it("should render all channels checkbox", () => {
    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} />
      </Wrapper>,
    );

    expect(screen.getByTestId("all-channel-permissions-checkbox")).toBeInTheDocument();
  });

  it("should render checkbox when hasAllChannels is true", () => {
    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} hasAllChannels={true} />
      </Wrapper>,
    );

    const checkbox = screen.getByTestId("all-channel-permissions-checkbox");

    expect(checkbox).toBeInTheDocument();
    expect(screen.getByText("Allow access to orders of all channels")).toBeInTheDocument();
  });

  it("should call onHasAllChannelsChange when checkbox is clicked", async () => {
    const user = userEvent.setup();

    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} />
      </Wrapper>,
    );

    const checkbox = screen.getByTestId("all-channel-permissions-checkbox");

    await user.click(checkbox);

    expect(defaultProps.onHasAllChannelsChange).toHaveBeenCalled();
  });

  it("should show multiselect when hasAllChannels is false", () => {
    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} hasAllChannels={false} />
      </Wrapper>,
    );

    expect(screen.getByTestId("channels")).toBeInTheDocument();
  });

  it("should not show multiselect when hasAllChannels is true", () => {
    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} hasAllChannels={true} />
      </Wrapper>,
    );

    expect(screen.queryByTestId("channels")).not.toBeInTheDocument();
  });

  it("should render checkbox when disabled prop is true", () => {
    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} disabled={true} />
      </Wrapper>,
    );

    const checkbox = screen.getByTestId("all-channel-permissions-checkbox");

    expect(checkbox).toBeInTheDocument();
  });

  it("should render checkbox when disabledSelectAllChannels is true", () => {
    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} disabledSelectAllChannels={true} />
      </Wrapper>,
    );

    const checkbox = screen.getByTestId("all-channel-permissions-checkbox");

    expect(checkbox).toBeInTheDocument();
  });

  it("should render description when provided", () => {
    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} description="Test description" />
      </Wrapper>,
    );

    expect(screen.getByText("Test description")).toBeInTheDocument();
  });

  it("should not render description when not provided", () => {
    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} />
      </Wrapper>,
    );

    expect(screen.queryByText("Test description")).not.toBeInTheDocument();
  });

  it("should render multiselect with correct channels", () => {
    const onChannelChange = jest.fn();

    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} onChannelChange={onChannelChange} />
      </Wrapper>,
    );

    const multiselect = screen.getByTestId("channels");

    expect(multiselect).toBeInTheDocument();
    expect(screen.getByText("Select visible order channels")).toBeInTheDocument();
  });

  it("should show selected channels in multiselect", () => {
    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} selectedChannels={["1"]} />
      </Wrapper>,
    );

    expect(screen.getByTestId("channels")).toBeInTheDocument();
  });

  it("should render multiselect when disabled prop is true", () => {
    render(
      <Wrapper>
        <ChannelPermission {...defaultProps} disabled={true} />
      </Wrapper>,
    );

    const multiselect = screen.getByTestId("channels");

    expect(multiselect).toBeInTheDocument();
  });
});
