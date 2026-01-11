import { ChannelPermission } from "@dashboard/components/ChannelPermission/ChannelPermission";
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

describe("ChannelPermission", () => {
  beforeEach(() => {
    mockedUseIntl.mockReturnValue({
      formatMessage: ({ defaultMessage }: any) => defaultMessage,
    } as any);
  });

  const allChannels = [
    { id: "1", name: "Channel 1" },
    { id: "2", name: "Channel 2" },
  ] as any;

  it("renders description and allows toggling all channels", () => {
    const onHasAllChannelsChange = jest.fn();

    render(
      <ChannelPermission
        description="desc"
        disabled={false}
        onHasAllChannelsChange={onHasAllChannelsChange}
        onChannelChange={jest.fn()}
        allChannels={allChannels}
        selectedChannels={[]}
        hasAllChannels={false}
        disabledSelectAllChannels={false}
      />,
    );

    expect(screen.getByText("desc")).toBeInTheDocument();

    const checkbox = screen.getByTestId("all-channel-permissions-checkbox");
    
    fireEvent.click(checkbox);

    expect(onHasAllChannelsChange).toHaveBeenCalled();
  });

  it("shows multiselect when not all channels are selected", () => {
    render(
      <ChannelPermission
        disabled={false}
        onHasAllChannelsChange={jest.fn()}
        onChannelChange={jest.fn()}
        allChannels={allChannels}
        selectedChannels={["1"]}
        hasAllChannels={false}
        disabledSelectAllChannels={false}
      />,
    );

    expect(screen.getByTestId("channels")).toBeInTheDocument();
  });

  it("hides multiselect when all channels are selected", () => {
    render(
      <ChannelPermission
        disabled={false}
        onHasAllChannelsChange={jest.fn()}
        onChannelChange={jest.fn()}
        allChannels={allChannels}
        selectedChannels={[]}
        hasAllChannels={true}
        disabledSelectAllChannels={false}
      />,
    );

    expect(screen.queryByTestId("channels")).not.toBeInTheDocument();
  });
});
