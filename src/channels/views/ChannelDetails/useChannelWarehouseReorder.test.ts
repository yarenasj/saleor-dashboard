/* eslint-disable @typescript-eslint/no-require-imports */
import { act, renderHook } from "@testing-library/react-hooks";

import { useChannelWarehousesReorder } from "./useChannelWarehouseReorder";

// Mock dependencies
const mockNotify = jest.fn();

jest.mock("@dashboard/hooks/useNotifier", () => jest.fn());

const mockReorderChannelWarehouses = jest.fn();
const mockReorderChannelWarehousesOpts = {
  loading: false,
  called: false,
  data: undefined,
};

jest.mock("@dashboard/graphql", () => ({
  useChannelReorderWarehousesMutation: jest.fn(),
}));

jest.mock("@dashboard/channels/views/ChannelDetails/handlers", () => ({
  calculateItemsOrderMoves: jest.fn(),
}));

jest.mock("@dashboard/utils/errors/channels", () => jest.fn());

jest.mock("react-intl", () => ({
  useIntl: jest.fn(() => ({
    formatMessage: jest.fn(x => x.defaultMessage),
  })),
}));

describe("useChannelWarehousesReorder", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    const useNotifier = require("@dashboard/hooks/useNotifier");
    const { useChannelReorderWarehousesMutation } = require("@dashboard/graphql");

    useNotifier.mockReturnValue(mockNotify);
    useChannelReorderWarehousesMutation.mockReturnValue([
      mockReorderChannelWarehouses,
      mockReorderChannelWarehousesOpts,
    ]);
  });

  describe("Successful Warehouse Reordering", () => {
    it("should reorder warehouses successfully", async () => {
      // Arrange
      const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");

      const warehouses = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
      ];

      const warehousesToDisplay = [
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
      ];

      const mockMoves = [
        { id: "warehouse-2", sortOrder: 0 },
        { id: "warehouse-1", sortOrder: 1 },
      ];

      calculateItemsOrderMoves.mockReturnValueOnce(mockMoves);
      mockReorderChannelWarehouses.mockResolvedValueOnce({
        data: {
          channelReorderWarehouses: {
            errors: [],
          },
        },
      });

      // Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      await act(async () => {
        await result.current.reorderChannelWarehouses({
          channelId: "channel-123",
          warehouses,
          warehousesToDisplay,
        });
      });

      // Assert
      expect(calculateItemsOrderMoves).toHaveBeenCalledWith(warehouses, warehousesToDisplay);
      expect(mockReorderChannelWarehouses).toHaveBeenCalledWith({
        variables: {
          channelId: "channel-123",
          moves: mockMoves,
        },
      });
    });

    it("should calculate moves correctly for multiple warehouses", async () => {
      // Arrange
      const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");

      const warehouses = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
        { __typename: "Warehouse" as const, id: "warehouse-3", name: "Warehouse 3" },
      ];

      const warehousesToDisplay = [
        { __typename: "Warehouse" as const, id: "warehouse-3", name: "Warehouse 3" },
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
      ];

      const mockMoves = [
        { id: "warehouse-3", sortOrder: 0 },
        { id: "warehouse-1", sortOrder: 1 },
        { id: "warehouse-2", sortOrder: 2 },
      ];

      calculateItemsOrderMoves.mockReturnValueOnce(mockMoves);
      mockReorderChannelWarehouses.mockResolvedValueOnce({
        data: {
          channelReorderWarehouses: {
            errors: [],
          },
        },
      });

      // Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      await act(async () => {
        await result.current.reorderChannelWarehouses({
          channelId: "channel-456",
          warehouses,
          warehousesToDisplay,
        });
      });

      // Assert
      expect(mockReorderChannelWarehouses).toHaveBeenCalledWith({
        variables: {
          channelId: "channel-456",
          moves: mockMoves,
        },
      });
    });

    it("should not call mutation when there are no moves", async () => {
      // Arrange
      const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");

      const warehouses = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
      ];

      const warehousesToDisplay = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
      ];

      calculateItemsOrderMoves.mockReturnValueOnce([]);

      // Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      await act(async () => {
        await result.current.reorderChannelWarehouses({
          channelId: "channel-123",
          warehouses,
          warehousesToDisplay,
        });
      });

      // Assert
      expect(mockReorderChannelWarehouses).not.toHaveBeenCalled();
    });

    it("should return undefined when no moves are calculated", async () => {
      // Arrange
      const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");

      const warehouses = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
      ];

      const warehousesToDisplay = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
      ];

      calculateItemsOrderMoves.mockReturnValueOnce([]);

      // Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      let returnValue;

      await act(async () => {
        returnValue = await result.current.reorderChannelWarehouses({
          channelId: "channel-123",
          warehouses,
          warehousesToDisplay,
        });
      });

      // Assert
      expect(returnValue).toBeUndefined();
    });
  });

  describe("Error Handling", () => {
    it("should notify errors when reorder fails", async () => {
        // Arrange
        const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");
        const getChannelsErrorMessage = require("@dashboard/utils/errors/channels");
        const { useChannelReorderWarehousesMutation } = require("@dashboard/graphql");

        const mockErrors = [
            {
            field: "warehouses",
            message: "Invalid warehouse order",
            code: "INVALID",
            },
        ];

        const mockMoves = [{ id: "warehouse-1", sortOrder: 0 }];

        calculateItemsOrderMoves.mockReturnValueOnce(mockMoves);
        getChannelsErrorMessage.mockReturnValue("Invalid warehouse order");

        // Mock mutation with onCompleted callback
        let onCompletedCallback: any;

        useChannelReorderWarehousesMutation.mockImplementation(({ onCompleted }: any) => {
            onCompletedCallback = onCompleted;

            return [mockReorderChannelWarehouses, mockReorderChannelWarehousesOpts];
        });

        mockReorderChannelWarehouses.mockImplementation(async () => {
            const result = {
            data: {
                channelReorderWarehouses: {
                errors: mockErrors,
                },
            },
            };

            if (onCompletedCallback) {
            onCompletedCallback(result.data);
            }

            return result;
        });

        // Act
        const { result } = renderHook(() => useChannelWarehousesReorder());

        await act(async () => {
            await result.current.reorderChannelWarehouses({
            channelId: "channel-123",
            warehouses: [
                { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
            ],
            warehousesToDisplay: [
                { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
            ],
            });
        });

        // Assert
        expect(mockNotify).toHaveBeenCalledWith({
            status: "error",
            text: "Invalid warehouse order",
        });
        expect(getChannelsErrorMessage).toHaveBeenCalledWith(
            mockErrors[0],
            expect.objectContaining({
            formatMessage: expect.any(Function),
            }),
        );
    });

    it("should notify multiple errors", async () => {
      // Arrange
      const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");
      const getChannelsErrorMessage = require("@dashboard/utils/errors/channels");
      const { useChannelReorderWarehousesMutation } = require("@dashboard/graphql");

      const mockErrors = [
        {
          field: "warehouses",
          message: "Warehouse not found",
          code: "NOT_FOUND",
        },
        {
          field: "channelId",
          message: "Channel not found",
          code: "NOT_FOUND",
        },
      ];

      const mockMoves = [{ id: "warehouse-1", sortOrder: 0 }];

      calculateItemsOrderMoves.mockReturnValueOnce(mockMoves);
      getChannelsErrorMessage
        .mockReturnValueOnce("Warehouse not found")
        .mockReturnValueOnce("Channel not found");

      // Mock mutation with onCompleted callback
      let onCompletedCallback: any;

      useChannelReorderWarehousesMutation.mockImplementation(({ onCompleted }: any) => {
        onCompletedCallback = onCompleted;

        return [mockReorderChannelWarehouses, mockReorderChannelWarehousesOpts];
      });

      mockReorderChannelWarehouses.mockImplementation(async () => {
        const result = {
          data: {
            channelReorderWarehouses: {
              errors: mockErrors,
            },
          },
        };

        if (onCompletedCallback) {
          onCompletedCallback(result.data);
        }

        return result;
      });

      // Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      await act(async () => {
        await result.current.reorderChannelWarehouses({
          channelId: "channel-123",
          warehouses: [
            { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
          ],
          warehousesToDisplay: [
            { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
          ],
        });
      });

      // Assert
      expect(mockNotify).toHaveBeenCalledTimes(2);
      expect(mockNotify).toHaveBeenCalledWith({
        status: "error",
        text: "Warehouse not found",
      });
      expect(mockNotify).toHaveBeenCalledWith({
        status: "error",
        text: "Channel not found",
      });
    });

    it("should handle empty errors array", async () => {
      // Arrange
      const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");
      const { useChannelReorderWarehousesMutation } = require("@dashboard/graphql");

      const mockMoves = [{ id: "warehouse-1", sortOrder: 0 }];

      calculateItemsOrderMoves.mockReturnValueOnce(mockMoves);

      // Mock mutation with onCompleted callback
      let onCompletedCallback: any;

      useChannelReorderWarehousesMutation.mockImplementation(({ onCompleted }: any) => {
        onCompletedCallback = onCompleted;

        return [mockReorderChannelWarehouses, mockReorderChannelWarehousesOpts];
      });

      mockReorderChannelWarehouses.mockImplementation(async () => {
        const result = {
          data: {
            channelReorderWarehouses: {
              errors: [],
            },
          },
        };

        if (onCompletedCallback) {
          onCompletedCallback(result.data);
        }

        return result;
      });

      // Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      await act(async () => {
        await result.current.reorderChannelWarehouses({
          channelId: "channel-123",
          warehouses: [
            { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
          ],
          warehousesToDisplay: [
            { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
          ],
        });
      });

      // Assert
      expect(mockNotify).not.toHaveBeenCalled();
    });

    it("should handle undefined errors", async () => {
      // Arrange
      const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");
      const { useChannelReorderWarehousesMutation } = require("@dashboard/graphql");

      const mockMoves = [{ id: "warehouse-1", sortOrder: 0 }];

      calculateItemsOrderMoves.mockReturnValueOnce(mockMoves);

      // Mock mutation with onCompleted callback
      let onCompletedCallback: any;

      useChannelReorderWarehousesMutation.mockImplementation(({ onCompleted }: any) => {
        onCompletedCallback = onCompleted;

        return [mockReorderChannelWarehouses, mockReorderChannelWarehousesOpts];
      });

      mockReorderChannelWarehouses.mockImplementation(async () => {
        const result = {
          data: {
            channelReorderWarehouses: {
              errors: undefined,
            },
          },
        };

        if (onCompletedCallback) {
          onCompletedCallback(result.data);
        }

        return result;
      });

      // Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      await act(async () => {
        await result.current.reorderChannelWarehouses({
          channelId: "channel-123",
          warehouses: [
            { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
          ],
          warehousesToDisplay: [
            { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
          ],
        });
      });

      // Assert
      expect(mockNotify).not.toHaveBeenCalled();
    });
  });

  describe("Edge Cases", () => {
    it("should handle empty warehouses array", async () => {
      // Arrange
      const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");

      calculateItemsOrderMoves.mockReturnValueOnce([]);

      // Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      await act(async () => {
        await result.current.reorderChannelWarehouses({
          channelId: "channel-123",
          warehouses: [],
          warehousesToDisplay: [],
        });
      });

      // Assert
      expect(mockReorderChannelWarehouses).not.toHaveBeenCalled();
    });

    it("should handle single warehouse", async () => {
      // Arrange
      const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");

      const warehouses = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
      ];

      const warehousesToDisplay = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
      ];

      calculateItemsOrderMoves.mockReturnValueOnce([]);

      // Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      await act(async () => {
        await result.current.reorderChannelWarehouses({
          channelId: "channel-123",
          warehouses,
          warehousesToDisplay,
        });
      });

      // Assert
      expect(calculateItemsOrderMoves).toHaveBeenCalledWith(warehouses, warehousesToDisplay);
      expect(mockReorderChannelWarehouses).not.toHaveBeenCalled();
    });

    it("should handle different channel IDs", async () => {
      // Arrange
      const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");

      const warehouses = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
      ];

      const warehousesToDisplay = [
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
      ];

      const mockMoves = [
        { id: "warehouse-2", sortOrder: 0 },
        { id: "warehouse-1", sortOrder: 1 },
      ];

      calculateItemsOrderMoves.mockReturnValueOnce(mockMoves);
      mockReorderChannelWarehouses.mockResolvedValueOnce({
        data: {
          channelReorderWarehouses: {
            errors: [],
          },
        },
      });

      // Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      await act(async () => {
        await result.current.reorderChannelWarehouses({
          channelId: "different-channel-id",
          warehouses,
          warehousesToDisplay,
        });
      });

      // Assert
      expect(mockReorderChannelWarehouses).toHaveBeenCalledWith({
        variables: {
          channelId: "different-channel-id",
          moves: mockMoves,
        },
      });
    });
  });

  describe("Return Value", () => {
    it("should return reorderChannelWarehouses function", () => {
      // Arrange & Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      // Assert
      expect(result.current.reorderChannelWarehouses).toBeDefined();
      expect(typeof result.current.reorderChannelWarehouses).toBe("function");
    });

    it("should return reorderChannelWarehousesOpts", () => {
      // Arrange & Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      // Assert
      expect(result.current.reorderChannelWarehousesOpts).toBeDefined();
      expect(result.current.reorderChannelWarehousesOpts).toEqual(
        mockReorderChannelWarehousesOpts,
      );
    });

    it("should return mutation result when reorder is called", async () => {
      // Arrange
      const { calculateItemsOrderMoves } = require("@dashboard/channels/views/ChannelDetails/handlers");

      const mockMoves = [{ id: "warehouse-1", sortOrder: 0 }];
      const mockResult = {
        data: {
          channelReorderWarehouses: {
            errors: [],
            channel: { id: "channel-123" },
          },
        },
      };

      calculateItemsOrderMoves.mockReturnValueOnce(mockMoves);
      mockReorderChannelWarehouses.mockResolvedValueOnce(mockResult);

      // Act
      const { result } = renderHook(() => useChannelWarehousesReorder());

      let returnValue;

      await act(async () => {
        returnValue = await result.current.reorderChannelWarehouses({
          channelId: "channel-123",
          warehouses: [
            { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
          ],
          warehousesToDisplay: [
            { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
          ],
        });
      });

      // Assert
      expect(returnValue).toEqual(mockResult);
    });
  });
});