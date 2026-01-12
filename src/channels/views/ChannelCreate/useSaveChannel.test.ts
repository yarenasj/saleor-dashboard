import { useUser } from "@dashboard/auth";
import { renderHook } from "@testing-library/react-hooks";

import { useSaveChannel } from "./useSaveChannel";

jest.mock("@dashboard/auth");
jest.mock("@dashboard/misc", () => ({
  extractMutationErrors: jest.fn((promise) => promise.then(() => [])),
}));

describe("useSaveChannel", () => {
  const mockCreateChannel = jest.fn();
  const mockReorderChannelWarehouses = jest.fn();
  const mockRefetchUser = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useUser as jest.Mock).mockReturnValue({ refetchUser: mockRefetchUser });
  });

  it("should call createChannel with correct input", async () => {
    mockCreateChannel.mockResolvedValue({
      data: {
        channelCreate: {
          channel: { id: "channel-1", warehouses: [] },
        },
      },
    });

    const { result } = renderHook(() =>
      useSaveChannel({
        createChannel: mockCreateChannel,
        reorderChannelWarehouses: mockReorderChannelWarehouses,
      }),
    );

    const input = {
      name: "New Channel",
      slug: "new-channel",
      currencyCode: "USD",
      defaultCountry: "US" as any,
    };
    const warehousesToDisplay = [];

    await result.current(input, warehousesToDisplay);

    expect(mockCreateChannel).toHaveBeenCalledWith({
      variables: { input },
    });
  });

  it("should call reorderChannelWarehouses after successful creation", async () => {
    mockCreateChannel.mockResolvedValue({
      data: {
        channelCreate: {
          channel: {
            id: "channel-1",
            warehouses: [{ id: "w1" }, { id: "w2" }],
          },
        },
      },
    });

    const { result } = renderHook(() =>
      useSaveChannel({
        createChannel: mockCreateChannel,
        reorderChannelWarehouses: mockReorderChannelWarehouses,
      }),
    );

    const input = {
      name: "New Channel",
      slug: "new-channel",
      currencyCode: "USD",
      defaultCountry: "US" as any,
    };
    const warehousesToDisplay = [{ id: "w2" }, { id: "w1" }] as any;

    await result.current(input, warehousesToDisplay);

    expect(mockReorderChannelWarehouses).toHaveBeenCalledWith({
      variables: {
        channelId: "channel-1",
        moves: expect.any(Array),
      },
    });
  });

  it("should refetch user after successful creation", async () => {
    mockCreateChannel.mockResolvedValue({
      data: {
        channelCreate: {
          channel: { id: "channel-1", warehouses: [] },
        },
      },
    });

    const { result } = renderHook(() =>
      useSaveChannel({
        createChannel: mockCreateChannel,
        reorderChannelWarehouses: mockReorderChannelWarehouses,
      }),
    );

    const input = {
      name: "New Channel",
      slug: "new-channel",
      currencyCode: "USD",
      defaultCountry: "US" as any,
    };
    const warehousesToDisplay = [];

    await result.current(input, warehousesToDisplay);

    expect(mockRefetchUser).toHaveBeenCalled();
  });

  it("should not call reorderChannelWarehouses if no channel id", async () => {
    mockCreateChannel.mockResolvedValue({
      data: {
        channelCreate: {
          channel: null,
        },
      },
    });

    const { result } = renderHook(() =>
      useSaveChannel({
        createChannel: mockCreateChannel,
        reorderChannelWarehouses: mockReorderChannelWarehouses,
      }),
    );

    const input = {
      name: "New Channel",
      slug: "new-channel",
      currencyCode: "USD",
      defaultCountry: "US" as any,
    };
    const warehousesToDisplay = [];

    await result.current(input, warehousesToDisplay);

    expect(mockReorderChannelWarehouses).not.toHaveBeenCalled();
  });

  it("should not refetch user if refetchUser is undefined", async () => {
    (useUser as jest.Mock).mockReturnValue({ refetchUser: undefined });
    mockCreateChannel.mockResolvedValue({
      data: {
        channelCreate: {
          channel: { id: "channel-1", warehouses: [] },
        },
      },
    });

    const { result } = renderHook(() =>
      useSaveChannel({
        createChannel: mockCreateChannel,
        reorderChannelWarehouses: mockReorderChannelWarehouses,
      }),
    );

    const input = {
      name: "New Channel",
      slug: "new-channel",
      currencyCode: "USD",
      defaultCountry: "US" as any,
    };
    const warehousesToDisplay = [];

    await result.current(input, warehousesToDisplay);

    expect(mockRefetchUser).not.toHaveBeenCalled();
  });

  it("should return errors from extractMutationErrors", async () => {
    const mockErrors = [{ message: "Error 1" }, { message: "Error 2" }];

    jest.requireMock("@dashboard/misc").extractMutationErrors.mockResolvedValue(mockErrors);
    mockCreateChannel.mockResolvedValue({
      data: {
        channelCreate: {
          channel: { id: "channel-1", warehouses: [] },
        },
      },
    });

    const { result } = renderHook(() =>
      useSaveChannel({
        createChannel: mockCreateChannel,
        reorderChannelWarehouses: mockReorderChannelWarehouses,
      }),
    );

    const input = {
      name: "New Channel",
      slug: "new-channel",
      currencyCode: "USD",
      defaultCountry: "US" as any,
    };
    const warehousesToDisplay = [];

    const errors = await result.current(input, warehousesToDisplay);

    expect(errors).toEqual(mockErrors);
  });

  it("should not call reorderChannelWarehouses if there are errors", async () => {
    const mockErrors = [{ message: "Error" }];

    jest.requireMock("@dashboard/misc").extractMutationErrors.mockResolvedValue(mockErrors);
    mockCreateChannel.mockResolvedValue({
      data: {
        channelCreate: {
          channel: { id: "channel-1", warehouses: [] },
        },
      },
    });

    const { result } = renderHook(() =>
      useSaveChannel({
        createChannel: mockCreateChannel,
        reorderChannelWarehouses: mockReorderChannelWarehouses,
      }),
    );

    const input = {
      name: "New Channel",
      slug: "new-channel",
      currencyCode: "USD",
      defaultCountry: "US" as any,
    };
    const warehousesToDisplay = [];

    await result.current(input, warehousesToDisplay);

    expect(mockReorderChannelWarehouses).not.toHaveBeenCalled();
  });
});
