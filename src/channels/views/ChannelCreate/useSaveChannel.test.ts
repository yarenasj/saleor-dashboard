/* eslint-disable @typescript-eslint/no-require-imports */
import { CountryCode } from "@dashboard/graphql";
import { act, renderHook } from "@testing-library/react-hooks";

import { useSaveChannel } from "./useSaveChannel";

// Mock dependencies
const mockRefetchUser = jest.fn();

jest.mock("@dashboard/auth", () => ({
  useUser: jest.fn(() => ({
    refetchUser: mockRefetchUser,
  })),
}));

jest.mock("@dashboard/misc", () => ({
  extractMutationErrors: jest.fn(),
}));

jest.mock("../ChannelDetails/handlers", () => ({
  calculateItemsOrderMoves: jest.fn(),
}));

const mockCreateChannel = jest.fn();
const mockReorderChannelWarehouses = jest.fn();

describe("useSaveChannel", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Successful Channel Creation", () => {
    it("should create channel with valid input", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");
      const { calculateItemsOrderMoves } = require("../ChannelDetails/handlers");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "USD",
        defaultCountry: CountryCode.US,
      };

      const warehousesToDisplay = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
      ];

      const mockChannelData = {
        data: {
          channelCreate: {
            channel: {
              id: "channel-123",
              name: "Test Channel",
              warehouses: [
                { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
                { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
              ],
            },
          },
        },
      };

      mockCreateChannel.mockResolvedValueOnce(mockChannelData);
      extractMutationErrors.mockResolvedValueOnce([]);
      calculateItemsOrderMoves.mockReturnValueOnce([]);

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      let errors;

      await act(async () => {
        errors = await result.current(channelInput, warehousesToDisplay);
      });

      // Assert
      expect(mockCreateChannel).toHaveBeenCalledWith({
        variables: {
          input: channelInput,
        },
      });
      expect(errors).toEqual([]);
    });

    it("should reorder warehouses after successful channel creation", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");
      const { calculateItemsOrderMoves } = require("../ChannelDetails/handlers");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "USD",
        defaultCountry: CountryCode.US,
      };

      const warehousesToDisplay = [
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
      ];

      const mockWarehouses = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
      ];

      const mockMoves = [
        { id: "warehouse-2", sortOrder: 0 },
        { id: "warehouse-1", sortOrder: 1 },
      ];

      const mockChannelData = {
        data: {
          channelCreate: {
            channel: {
              id: "channel-123",
              name: "Test Channel",
              warehouses: mockWarehouses,
            },
          },
        },
      };

      mockCreateChannel.mockResolvedValueOnce(mockChannelData);
      extractMutationErrors.mockResolvedValueOnce([]);
      calculateItemsOrderMoves.mockReturnValueOnce(mockMoves);
      mockReorderChannelWarehouses.mockResolvedValueOnce({});

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      await act(async () => {
        await result.current(channelInput, warehousesToDisplay);
      });

      // Assert
      expect(calculateItemsOrderMoves).toHaveBeenCalledWith(mockWarehouses, warehousesToDisplay);
      expect(mockReorderChannelWarehouses).toHaveBeenCalledWith({
        variables: {
          channelId: "channel-123",
          moves: mockMoves,
        },
      });
    });

    it("should refetch user after successful channel creation", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");
      const { calculateItemsOrderMoves } = require("../ChannelDetails/handlers");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "EUR",
        defaultCountry: CountryCode.DE,
      };

      const mockChannelData = {
        data: {
          channelCreate: {
            channel: {
              id: "channel-123",
              name: "Test Channel",
              warehouses: [],
            },
          },
        },
      };

      mockCreateChannel.mockResolvedValueOnce(mockChannelData);
      extractMutationErrors.mockResolvedValueOnce([]);
      calculateItemsOrderMoves.mockReturnValueOnce([]);
      mockRefetchUser.mockResolvedValueOnce({});

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      await act(async () => {
        await result.current(channelInput, []);
      });

      // Assert
      expect(mockRefetchUser).toHaveBeenCalled();
    });

    it("should handle channel creation with empty warehouses", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");
      const { calculateItemsOrderMoves } = require("../ChannelDetails/handlers");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "GBP",
        defaultCountry: CountryCode.GB,
      };

      const mockChannelData = {
        data: {
          channelCreate: {
            channel: {
              id: "channel-123",
              name: "Test Channel",
              warehouses: [],
            },
          },
        },
      };

      mockCreateChannel.mockResolvedValueOnce(mockChannelData);
      extractMutationErrors.mockResolvedValueOnce([]);
      calculateItemsOrderMoves.mockReturnValueOnce([]);

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      await act(async () => {
        await result.current(channelInput, []);
      });

      // Assert
      expect(calculateItemsOrderMoves).toHaveBeenCalledWith([], []);
      expect(mockReorderChannelWarehouses).toHaveBeenCalled();
    });
  });

  describe("Error Handling", () => {
    it("should return errors when channel creation fails", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "USD",
        defaultCountry: CountryCode.US,
      };

      const mockErrors = [
        {
          field: "slug",
          message: "Channel with this slug already exists",
          code: "UNIQUE",
        },
      ];

      mockCreateChannel.mockResolvedValueOnce({
        data: null,
      });
      extractMutationErrors.mockResolvedValueOnce(mockErrors);

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      let errors;

      await act(async () => {
        errors = await result.current(channelInput, []);
      });

      // Assert
      expect(errors).toEqual(mockErrors);
      expect(mockReorderChannelWarehouses).not.toHaveBeenCalled();
      expect(mockRefetchUser).not.toHaveBeenCalled();
    });

    it("should not reorder warehouses when there are errors", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");
      const { calculateItemsOrderMoves } = require("../ChannelDetails/handlers");

      const channelInput = {
        name: "",
        slug: "",
        currencyCode: "USD",
        defaultCountry: CountryCode.US,
      };

      const mockErrors = [
        {
          field: "name",
          message: "This field is required",
          code: "REQUIRED",
        },
      ];

      mockCreateChannel.mockResolvedValueOnce({
        data: null,
      });
      extractMutationErrors.mockResolvedValueOnce(mockErrors);

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      await act(async () => {
        await result.current(channelInput, []);
      });

      // Assert
      expect(calculateItemsOrderMoves).not.toHaveBeenCalled();
      expect(mockReorderChannelWarehouses).not.toHaveBeenCalled();
    });

    it("should not refetch user when there are errors", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "INVALID",
        defaultCountry: CountryCode.US,
      };

      const mockErrors = [
        {
          field: "currencyCode",
          message: "Invalid currency code",
          code: "INVALID",
        },
      ];

      mockCreateChannel.mockResolvedValueOnce({
        data: null,
      });
      extractMutationErrors.mockResolvedValueOnce(mockErrors);

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      await act(async () => {
        await result.current(channelInput, []);
      });

      // Assert
      expect(mockRefetchUser).not.toHaveBeenCalled();
    });

    it("should handle multiple validation errors", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");

      const channelInput = {
        name: "",
        slug: "",
        currencyCode: "INVALID",
        defaultCountry: CountryCode.US,
      };

      const mockErrors = [
        {
          field: "name",
          message: "This field is required",
          code: "REQUIRED",
        },
        {
          field: "slug",
          message: "This field is required",
          code: "REQUIRED",
        },
        {
          field: "currencyCode",
          message: "Invalid currency code",
          code: "INVALID",
        },
      ];

      mockCreateChannel.mockResolvedValueOnce({
        data: null,
      });
      extractMutationErrors.mockResolvedValueOnce(mockErrors);

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      let errors;

      await act(async () => {
        errors = await result.current(channelInput, []);
      });

      // Assert
      expect(errors).toHaveLength(3);
      expect(errors).toEqual(mockErrors);
    });
  });

  describe("Edge Cases", () => {
    it("should handle channel creation without channelId", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");
      const { calculateItemsOrderMoves } = require("../ChannelDetails/handlers");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "USD",
        defaultCountry: CountryCode.US,
      };

      const mockChannelData = {
        data: {
          channelCreate: {
            channel: {
              id: null,
              name: "Test Channel",
              warehouses: [],
            },
          },
        },
      };

      mockCreateChannel.mockResolvedValueOnce(mockChannelData);
      extractMutationErrors.mockResolvedValueOnce([]);
      calculateItemsOrderMoves.mockReturnValueOnce([]);

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      await act(async () => {
        await result.current(channelInput, []);
      });

      // Assert
      expect(mockReorderChannelWarehouses).not.toHaveBeenCalled();
    });

    it("should handle channel creation with undefined warehouses", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");
      const { calculateItemsOrderMoves } = require("../ChannelDetails/handlers");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "USD",
        defaultCountry: CountryCode.US,
      };

      const mockChannelData = {
        data: {
          channelCreate: {
            channel: {
              id: "channel-123",
              name: "Test Channel",
              warehouses: undefined,
            },
          },
        },
      };

      mockCreateChannel.mockResolvedValueOnce(mockChannelData);
      extractMutationErrors.mockResolvedValueOnce([]);
      calculateItemsOrderMoves.mockReturnValueOnce([]);

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      await act(async () => {
        await result.current(channelInput, []);
      });

      // Assert
      expect(calculateItemsOrderMoves).toHaveBeenCalledWith([], []);
    });

    it("should handle refetchUser being undefined", async () => {
      // Arrange
      const { useUser } = require("@dashboard/auth");
      const { extractMutationErrors } = require("@dashboard/misc");
      const { calculateItemsOrderMoves } = require("../ChannelDetails/handlers");

      useUser.mockReturnValueOnce({
        refetchUser: undefined,
      });

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "JPY",
        defaultCountry: CountryCode.JP,
      };

      const mockChannelData = {
        data: {
          channelCreate: {
            channel: {
              id: "channel-123",
              name: "Test Channel",
              warehouses: [],
            },
          },
        },
      };

      mockCreateChannel.mockResolvedValueOnce(mockChannelData);
      extractMutationErrors.mockResolvedValueOnce([]);
      calculateItemsOrderMoves.mockReturnValueOnce([]);

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      await act(async () => {
        await result.current(channelInput, []);
      });

      // Assert - Should not throw error
      expect(mockCreateChannel).toHaveBeenCalled();
    });

    it("should handle null channel data", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "CAD",
        defaultCountry: CountryCode.CA,
      };

      const mockChannelData = {
        data: {
          channelCreate: {
            channel: null,
          },
        },
      };

      mockCreateChannel.mockResolvedValueOnce(mockChannelData);
      extractMutationErrors.mockResolvedValueOnce([]);

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      await act(async () => {
        await result.current(channelInput, []);
      });

      // Assert - Should handle gracefully
      expect(mockCreateChannel).toHaveBeenCalled();
    });
  });

  describe("Warehouse Reordering", () => {
    it("should reorder warehouses with single move", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");
      const { calculateItemsOrderMoves } = require("../ChannelDetails/handlers");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "AUD",
        defaultCountry: CountryCode.AU,
      };

      const warehousesToDisplay = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
      ];

      const mockWarehouses = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
      ];

      const mockMove = { id: "warehouse-1", sortOrder: 0 };

      const mockChannelData = {
        data: {
          channelCreate: {
            channel: {
              id: "channel-123",
              name: "Test Channel",
              warehouses: mockWarehouses,
            },
          },
        },
      };

      mockCreateChannel.mockResolvedValueOnce(mockChannelData);
      extractMutationErrors.mockResolvedValueOnce([]);
      calculateItemsOrderMoves.mockReturnValueOnce(mockMove);
      mockReorderChannelWarehouses.mockResolvedValueOnce({});

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      await act(async () => {
        await result.current(channelInput, warehousesToDisplay);
      });

      // Assert
      expect(mockReorderChannelWarehouses).toHaveBeenCalledWith({
        variables: {
          channelId: "channel-123",
          moves: mockMove,
        },
      });
    });

    it("should reorder warehouses with multiple moves", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");
      const { calculateItemsOrderMoves } = require("../ChannelDetails/handlers");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "BRL",
        defaultCountry: CountryCode.BR,
      };

      const warehousesToDisplay = [
        { __typename: "Warehouse" as const, id: "warehouse-3", name: "Warehouse 3" },
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
      ];

      const mockWarehouses = [
        { __typename: "Warehouse" as const, id: "warehouse-1", name: "Warehouse 1" },
        { __typename: "Warehouse" as const, id: "warehouse-2", name: "Warehouse 2" },
        { __typename: "Warehouse" as const, id: "warehouse-3", name: "Warehouse 3" },
      ];

      const mockMoves = [
        { id: "warehouse-3", sortOrder: 0 },
        { id: "warehouse-1", sortOrder: 1 },
        { id: "warehouse-2", sortOrder: 2 },
      ];

      const mockChannelData = {
        data: {
          channelCreate: {
            channel: {
              id: "channel-123",
              name: "Test Channel",
              warehouses: mockWarehouses,
            },
          },
        },
      };

      mockCreateChannel.mockResolvedValueOnce(mockChannelData);
      extractMutationErrors.mockResolvedValueOnce([]);
      calculateItemsOrderMoves.mockReturnValueOnce(mockMoves);
      mockReorderChannelWarehouses.mockResolvedValueOnce({});

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      await act(async () => {
        await result.current(channelInput, warehousesToDisplay);
      });

      // Assert
      expect(mockReorderChannelWarehouses).toHaveBeenCalledWith({
        variables: {
          channelId: "channel-123",
          moves: mockMoves,
        },
      });
    });
  });

  describe("Return Function", () => {
    it("should return a function", () => {
      // Arrange & Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      // Assert
      expect(typeof result.current).toBe("function");
    });

    it("should return errors array", async () => {
      // Arrange
      const { extractMutationErrors } = require("@dashboard/misc");

      const channelInput = {
        name: "Test Channel",
        slug: "test-channel",
        currencyCode: "MXN",
        defaultCountry: CountryCode.MX,
      };

      mockCreateChannel.mockResolvedValueOnce({
        data: {
          channelCreate: {
            channel: {
              id: "channel-123",
              warehouses: [],
            },
          },
        },
      });
      extractMutationErrors.mockResolvedValueOnce([]);

      // Act
      const { result } = renderHook(() =>
        useSaveChannel({
          createChannel: mockCreateChannel,
          reorderChannelWarehouses: mockReorderChannelWarehouses,
        }),
      );

      let returnValue;

      await act(async () => {
        returnValue = await result.current(channelInput, []);
      });

      // Assert
      expect(Array.isArray(returnValue)).toBe(true);
    });
  });
});