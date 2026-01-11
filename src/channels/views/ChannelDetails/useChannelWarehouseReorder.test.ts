import { renderHook, act } from "@testing-library/react-hooks";
import { useChannelWarehousesReorder } from "@dashboard/channels/views/ChannelDetails/useChannelWarehouseReorder";
import { useChannelReorderWarehousesMutation } from "@dashboard/graphql";
import useNotifier from "@dashboard/hooks/useNotifier";
import getChannelsErrorMessage from "@dashboard/utils/errors/channels";
import { useIntl } from "react-intl";
import { calculateItemsOrderMoves } from "@dashboard/channels/views/ChannelDetails/handlers";

jest.mock("@dashboard/graphql", () => ({
  useChannelReorderWarehousesMutation: jest.fn(),
}));

jest.mock("@dashboard/hooks/useNotifier", () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock("@dashboard/utils/errors/channels", () => ({
  __esModule: true,
  default: jest.fn(() => "channel-error"),
}));

jest.mock("react-intl", () => ({
  __esModule: true,
  ...jest.requireActual("react-intl"),
  useIntl: jest.fn(),
}));

jest.mock("@dashboard/channels/views/ChannelDetails/handlers", () => ({
  calculateItemsOrderMoves: jest.fn(),
}));

const mockedUseChannelReorderWarehousesMutation =
  useChannelReorderWarehousesMutation as jest.MockedFunction<
    typeof useChannelReorderWarehousesMutation
  >;
const mockedUseNotifier = useNotifier as jest.MockedFunction<typeof useNotifier>;
const mockedUseIntl = useIntl as jest.MockedFunction<typeof useIntl>;
const mockedGetChannelsErrorMessage = getChannelsErrorMessage as jest.MockedFunction<
  typeof getChannelsErrorMessage
>;
const mockedCalculateItemsOrderMoves =
  calculateItemsOrderMoves as jest.MockedFunction<typeof calculateItemsOrderMoves>;

describe("useChannelWarehousesReorder", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockedUseNotifier.mockReturnValue(jest.fn() as any);
    mockedUseIntl.mockReturnValue({ formatMessage: jest.fn() } as any);
  });

  it("does nothing when there are no moves", () => {
    const reorderMock = jest.fn();
    mockedUseChannelReorderWarehousesMutation.mockReturnValue([reorderMock, {} as any] as any);
    mockedCalculateItemsOrderMoves.mockReturnValue([] as any);

    const { result } = renderHook(() => useChannelWarehousesReorder());

    act(() => {
      result.current.reorderChannelWarehouses({
        channelId: "1",
        warehouses: [{ id: "w1" }] as any,
        warehousesToDisplay: [{ id: "w1" }] as any,
      });
    });

    expect(reorderMock).not.toHaveBeenCalled();
  });

  it("calls mutation when moves exist", () => {
    const reorderMock = jest.fn();
    mockedUseChannelReorderWarehousesMutation.mockReturnValue([reorderMock, {} as any] as any);
    mockedCalculateItemsOrderMoves.mockReturnValue([{ sortOrder: 1 }] as any);

    const { result } = renderHook(() => useChannelWarehousesReorder());

    act(() => {
      result.current.reorderChannelWarehouses({
        channelId: "channel-1",
        warehouses: [{ id: "w1" }] as any,
        warehousesToDisplay: [{ id: "w1" }] as any,
      });
    });

    expect(reorderMock).toHaveBeenCalledWith({
      variables: {
        channelId: "channel-1",
        moves: [{ sortOrder: 1 }],
      },
    });
  });

  it("notifies errors from onCompleted callback", () => {
    const reorderMock = jest.fn();
    let onCompleted: (data: any) => void = () => {};

    mockedUseChannelReorderWarehousesMutation.mockImplementation((options: any) => {
      onCompleted = options.onCompleted;

      return [reorderMock, {} as any] as any;
    });

    const notify = jest.fn();
    mockedUseNotifier.mockReturnValue(notify as any);

    mockedCalculateItemsOrderMoves.mockReturnValue([{ sortOrder: 1 }] as any);

    renderHook(() => useChannelWarehousesReorder());

    const error = { code: "ERR" } as any;

    onCompleted({
      channelReorderWarehouses: {
        errors: [error],
      },
    });

    expect(mockedGetChannelsErrorMessage).toHaveBeenCalledWith(error, expect.anything());
    expect(notify).toHaveBeenCalledWith(expect.objectContaining({ status: "error" }));
  });
});
