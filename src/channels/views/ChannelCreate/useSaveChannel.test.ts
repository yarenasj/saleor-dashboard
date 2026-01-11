import { useSaveChannel } from "@dashboard/channels/views/ChannelCreate/useSaveChannel";
import { useUser } from "@dashboard/auth";
import { calculateItemsOrderMoves } from "@dashboard/channels/views/ChannelDetails/handlers";
import { extractMutationErrors } from "@dashboard/misc";

jest.mock("@dashboard/auth", () => ({
  useUser: jest.fn(),
}));

jest.mock("@dashboard/channels/views/ChannelDetails/handlers", () => ({
  calculateItemsOrderMoves: jest.fn(),
}));

jest.mock("@dashboard/misc", () => ({
  extractMutationErrors: jest.fn(),
}));

const mockedUseUser = useUser as jest.MockedFunction<typeof useUser>;
const mockedCalculateItemsOrderMoves =
  calculateItemsOrderMoves as jest.MockedFunction<typeof calculateItemsOrderMoves>;
const mockedExtractMutationErrors =
  extractMutationErrors as jest.MockedFunction<typeof extractMutationErrors>;

describe("useSaveChannel", () => {
  const createChannel = jest.fn();
  const reorderChannelWarehouses = jest.fn();
  let refetchUserMock: jest.Mock;

  beforeEach(() => {
    jest.resetAllMocks();
    refetchUserMock = jest.fn();
    mockedUseUser.mockReturnValue({ refetchUser: refetchUserMock } as any);
  });

  it("creates channel, reorders warehouses and refetches user when no errors", async () => {
    const channelId = "channel-1";
    const warehousesToDisplay = [{ id: "w1" }] as any;

    const createChannelPromise = Promise.resolve({
      data: {
        channelCreate: {
          channel: {
            id: channelId,
            warehouses: [],
          },
        },
      },
    } as any);

    createChannel.mockReturnValue(createChannelPromise as any);
    mockedExtractMutationErrors.mockResolvedValue([]);
    mockedCalculateItemsOrderMoves.mockReturnValue([{ sortOrder: 1 }] as any);

    const saveChannel = useSaveChannel({ createChannel, reorderChannelWarehouses } as any);

    const errors = await saveChannel({ name: "Channel" } as any, warehousesToDisplay);

    expect(errors).toEqual([]);
    await createChannelPromise;

    expect(mockedCalculateItemsOrderMoves).toHaveBeenCalled();
    expect(reorderChannelWarehouses).toHaveBeenCalledWith({
      variables: { channelId, moves: [{ sortOrder: 1 }] },
    });
    expect(refetchUserMock).toHaveBeenCalled();
  });

  it("returns errors and does not reorder or refetch when mutation has errors", async () => {
    const warehousesToDisplay = [] as any;
    const createChannelPromise = Promise.resolve({
      data: {
        channelCreate: {
          channel: null,
        },
      },
    } as any);

    createChannel.mockReturnValue(createChannelPromise as any);
    mockedExtractMutationErrors.mockResolvedValue(["some-error"] as any);

    const saveChannel = useSaveChannel({ createChannel, reorderChannelWarehouses } as any);

    const errors = await saveChannel({ name: "Channel" } as any, warehousesToDisplay);

    expect(errors).toEqual(["some-error"]);
    expect(mockedCalculateItemsOrderMoves).not.toHaveBeenCalled();
    expect(reorderChannelWarehouses).not.toHaveBeenCalled();
  });
});
