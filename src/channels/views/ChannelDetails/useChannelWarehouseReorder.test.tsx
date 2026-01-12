import React from "react";

import { useChannelReorderWarehousesMutation } from "@dashboard/graphql";
import useNotifier from "@dashboard/hooks/useNotifier";
import { renderHook } from "@testing-library/react-hooks";
import { IntlProvider } from "react-intl";

import { useChannelWarehousesReorder } from "./useChannelWarehouseReorder";

jest.mock("@dashboard/graphql");
jest.mock("@dashboard/hooks/useNotifier");
jest.mock("@dashboard/utils/errors/channels", () => ({
  __esModule: true,
  default: jest.fn((error) => error.message || "Error"),
}));

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <IntlProvider locale="en">{children}</IntlProvider>
);

describe("useChannelWarehousesReorder", () => {
  const mockNotify = jest.fn();
  const mockReorderMutation = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useNotifier as jest.Mock).mockReturnValue(mockNotify);
    (useChannelReorderWarehousesMutation as jest.Mock).mockReturnValue([
      mockReorderMutation,
      { loading: false },
    ]);
  });

  it("should return reorder function and options", () => {
    const { result } = renderHook(() => useChannelWarehousesReorder(), { wrapper });

    expect(result.current).toHaveProperty("reorderChannelWarehouses");
    expect(result.current).toHaveProperty("reorderChannelWarehousesOpts");
  });

  it("should call mutation with correct variables", () => {
    const { result } = renderHook(() => useChannelWarehousesReorder(), { wrapper });

    const warehouses = [{ id: "w1" }, { id: "w2" }] as any;
    const warehousesToDisplay = [{ id: "w2" }, { id: "w1" }] as any;

    result.current.reorderChannelWarehouses({
      channelId: "channel-1",
      warehouses,
      warehousesToDisplay,
    });

    expect(mockReorderMutation).toHaveBeenCalledWith({
      variables: {
        channelId: "channel-1",
        moves: expect.any(Array),
      },
    });
  });

  it("should not call mutation if no moves", () => {
    const { result } = renderHook(() => useChannelWarehousesReorder(), { wrapper });

    const warehouses = [{ id: "w1" }, { id: "w2" }] as any;
    const warehousesToDisplay = [{ id: "w1" }, { id: "w2" }] as any;

    result.current.reorderChannelWarehouses({
      channelId: "channel-1",
      warehouses,
      warehousesToDisplay,
    });

    expect(mockReorderMutation).not.toHaveBeenCalled();
  });

  it("should notify on error", () => {
    const mockOnCompleted = jest.fn();

    (useChannelReorderWarehousesMutation as jest.Mock).mockImplementation((options) => {
      mockOnCompleted.mockImplementation(options.onCompleted);

      return [mockReorderMutation, { loading: false }];
    });

    renderHook(() => useChannelWarehousesReorder(), { wrapper });

    const data = {
      channelReorderWarehouses: {
        errors: [{ message: "Error 1" }, { message: "Error 2" }],
      },
    };

    mockOnCompleted(data);

    expect(mockNotify).toHaveBeenCalledTimes(2);
  });

  it("should not notify if no errors", () => {
    const mockOnCompleted = jest.fn();

    (useChannelReorderWarehousesMutation as jest.Mock).mockImplementation((options) => {
      mockOnCompleted.mockImplementation(options.onCompleted);

      return [mockReorderMutation, { loading: false }];
    });

    renderHook(() => useChannelWarehousesReorder(), { wrapper });

    const data = {
      channelReorderWarehouses: {
        errors: [],
      },
    };

    mockOnCompleted(data);

    expect(mockNotify).not.toHaveBeenCalled();
  });

  it("should handle null errors", () => {
    const mockOnCompleted = jest.fn();

    (useChannelReorderWarehousesMutation as jest.Mock).mockImplementation((options) => {
      mockOnCompleted.mockImplementation(options.onCompleted);

      return [mockReorderMutation, { loading: false }];
    });

    renderHook(() => useChannelWarehousesReorder(), { wrapper });

    const data = {
      channelReorderWarehouses: {
        errors: null,
      },
    };

    mockOnCompleted(data);

    expect(mockNotify).not.toHaveBeenCalled();
  });

  it("should return undefined if no moves to make", () => {
    const { result } = renderHook(() => useChannelWarehousesReorder(), { wrapper });

    const warehouses = [{ id: "w1" }] as any;
    const warehousesToDisplay = [{ id: "w1" }] as any;

    const returnValue = result.current.reorderChannelWarehouses({
      channelId: "channel-1",
      warehouses,
      warehousesToDisplay,
    });

    expect(returnValue).toBeUndefined();
  });
});
