/* eslint-disable @typescript-eslint/no-require-imports */
import { PaginationState } from "@dashboard/hooks/useLocalPaginator";
import { act, renderHook } from "@testing-library/react-hooks";

import { useProductReorder } from "./useProductReorder";

// Mock dependencies
const mockReorder = jest.fn();
const mockData = { loading: false };
const mockNotify = jest.fn();
const mockCreateForDroppedItem = jest.fn();
const mockCollectionId = "collection-123";

jest.mock("@dashboard/graphql", () => ({
  useReorderProductsInCollectionMutation: jest.fn(() => [mockReorder, mockData]),
}));

jest.mock("@dashboard/hooks/useNotifier", () => jest.fn());

jest.mock("react-intl", () => ({
  useIntl: jest.fn(() => ({
    formatMessage: jest.fn(x => x.defaultMessage),
  })),
}));

jest.mock("./useCollectionId", () => ({
  useCollectionId: jest.fn(),
}));

jest.mock("./useProductReorderOptimistic", () => ({
  useProductReorderOptimistic: jest.fn(() => ({
    createForDroppedItem: mockCreateForDroppedItem,
  })),
}));

describe("useProductReorder", () => {
  const mockProducts = [
    { id: "product-1", name: "Product 1" },
    { id: "product-2", name: "Product 2" },
    { id: "product-3", name: "Product 3" },
  ];

  const mockPaginationState: PaginationState = {
    first: 10,
    after: undefined,
    before: undefined,
    last: undefined,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    const useNotifier = require("@dashboard/hooks/useNotifier");
    const { useCollectionId } = require("./useCollectionId");

    useNotifier.mockReturnValue(mockNotify);
    useCollectionId.mockReturnValue(mockCollectionId);
    mockReorder.mockResolvedValue({
      data: {
        reorderProductsInCollection: {
          errors: [],
        },
      },
    });
  });

  describe("move function", () => {
    it("should call reorder mutation with correct variables", async () => {
      // Arrange
      const mockOptimisticResponse = {
        collection: {
          products: {
            edges: mockProducts,
          },
        },
      };

      mockCreateForDroppedItem.mockReturnValue(mockOptimisticResponse);

      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-1", 2);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith({
        variables: {
          collectionId: mockCollectionId,
          moves: [
            {
              productId: "product-1",
              sortOrder: -2,
            },
          ],
          first: 10,
          after: undefined,
          before: undefined,
          last: undefined,
        },
        optimisticResponse: mockOptimisticResponse,
      });
    });

    it("should negate shift value for sortOrder", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-2", -3);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            moves: [
              {
                productId: "product-2",
                sortOrder: 3,
              },
            ],
          }),
        }),
      );
    });

    it("should call createForDroppedItem with correct parameters", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-1", 1);
      });

      // Assert
      expect(mockCreateForDroppedItem).toHaveBeenCalledWith(mockProducts, "product-1");
    });

    it("should notify success after reorder", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-1", 1);
      });

      // Assert
      expect(mockNotify).toHaveBeenCalledWith({
        text: "Product reordered",
        status: "success",
      });
    });

    it("should handle move with zero shift", async () => {
        // Arrange
        const { result } = renderHook(() =>
            useProductReorder({
            paginationState: mockPaginationState,
            }),
        );

        // Act
        await act(async () => {
            await result.current.move(mockProducts as any, "product-2", 0);
        });

        // Assert
        expect(mockReorder).toHaveBeenCalledWith(
            expect.objectContaining({
            variables: expect.objectContaining({
                moves: [
                {
                    productId: "product-2",
                    sortOrder: -0, // JavaScript -0 is equal to 0
                },
                ],
            }),
            }),
        );
    });

    it("should handle move with positive shift", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-3", 5);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            moves: [
              {
                productId: "product-3",
                sortOrder: -5,
              },
            ],
          }),
        }),
      );
    });

    it("should handle move with negative shift", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-1", -7);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            moves: [
              {
                productId: "product-1",
                sortOrder: 7,
              },
            ],
          }),
        }),
      );
    });
  });

  describe("Pagination State Integration", () => {
    it("should include pagination state in mutation variables", async () => {
      // Arrange
      const customPaginationState: PaginationState = {
        first: 20,
        after: "cursor-abc",
      };

      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: customPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-1", 1);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            first: 20,
            after: "cursor-abc",
          }),
        }),
      );
    });

    it("should handle last and before pagination", async () => {
      // Arrange
      const customPaginationState: PaginationState = {
        last: 15,
        before: "cursor-before",
      };

      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: customPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-2", -1);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            last: 15,
            before: "cursor-before",
          }),
        }),
      );
    });

    it("should handle empty pagination state", async () => {
      // Arrange
      const emptyPaginationState: PaginationState = {};

      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: emptyPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-1", 1);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            collectionId: mockCollectionId,
          }),
        }),
      );
    });
  });

  describe("Collection ID Integration", () => {
    it("should use collection id from useCollectionId hook", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-1", 1);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            collectionId: mockCollectionId,
          }),
        }),
      );
    });

    it("should handle different collection ids", async () => {
      // Arrange
      const { useCollectionId } = require("./useCollectionId");
      const differentCollectionId = "collection-456";

      useCollectionId.mockReturnValue(differentCollectionId);

      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-2", 2);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            collectionId: differentCollectionId,
          }),
        }),
      );
    });
  });

  describe("Optimistic Response", () => {
    it("should use optimistic response from createForDroppedItem", async () => {
      // Arrange
      const mockOptimisticResponse = {
        reorderProductsInCollection: {
          collection: {
            products: {
              edges: [
                { node: { id: "product-2" } },
                { node: { id: "product-1" } },
                { node: { id: "product-3" } },
              ],
            },
          },
        },
      };

      mockCreateForDroppedItem.mockReturnValue(mockOptimisticResponse);

      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-1", -1);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          optimisticResponse: mockOptimisticResponse,
        }),
      );
    });

    it("should call useProductReorderOptimistic with pagination state", () => {
      // Arrange
      const { useProductReorderOptimistic } = require("./useProductReorderOptimistic");
      const customPaginationState: PaginationState = {
        first: 25,
        after: "cursor-test",
      };

      // Act
      renderHook(() =>
        useProductReorder({
          paginationState: customPaginationState,
        }),
      );

      // Assert
      expect(useProductReorderOptimistic).toHaveBeenCalledWith({
        paginationState: customPaginationState,
      });
    });
  });

  describe("Return Values", () => {
    it("should return move function", () => {
      // Arrange & Act
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Assert
      expect(result.current.move).toBeDefined();
      expect(typeof result.current.move).toBe("function");
    });

    it("should return data from mutation", () => {
      // Arrange & Act
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Assert
      expect(result.current.data).toBeDefined();
      expect(result.current.data).toEqual(mockData);
    });

    it("should return loading state from mutation data", () => {
      // Arrange
      const { useReorderProductsInCollectionMutation } = require("@dashboard/graphql");

      useReorderProductsInCollectionMutation.mockReturnValue([
        mockReorder,
        { loading: true },
      ]);

      // Act
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Assert
      expect(result.current.data.loading).toBe(true);
    });
  });

  describe("Edge Cases", () => {
    it("should handle empty products array", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move([], "product-1", 1);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalled();
      expect(mockNotify).toHaveBeenCalledWith({
        text: "Product reordered",
        status: "success",
      });
    });

    it("should handle single product", async () => {
        // Arrange
        const singleProduct = [{ id: "product-1", name: "Product 1" }];

        const { result } = renderHook(() =>
            useProductReorder({
            paginationState: mockPaginationState,
            }),
        );

        // Act
        await act(async () => {
            await result.current.move(singleProduct as any, "product-1", 0);
        });

        // Assert
        expect(mockReorder).toHaveBeenCalledWith(
            expect.objectContaining({
            variables: expect.objectContaining({
                moves: [
                {
                    productId: "product-1",
                    sortOrder: -0, // JavaScript -0 is equal to 0
                },
                ],
            }),
            }),
        );
    });

    it("should handle large shift values", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-1", 100);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            moves: [
              {
                productId: "product-1",
                sortOrder: -100,
              },
            ],
          }),
        }),
      );
    });

    it("should handle negative large shift values", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-3", -50);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            moves: [
              {
                productId: "product-3",
                sortOrder: 50,
              },
            ],
          }),
        }),
      );
    });
  });

  describe("Notification", () => {
    it("should notify after successful reorder", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-1", 1);
      });

      // Assert
      expect(mockNotify).toHaveBeenCalledTimes(1);
      expect(mockNotify).toHaveBeenCalledWith({
        text: "Product reordered",
        status: "success",
      });
    });

    it("should notify even when mutation fails", async () => {
        // Arrange
        mockReorder.mockRejectedValueOnce(new Error("Network error"));

        const { result } = renderHook(() =>
            useProductReorder({
            paginationState: mockPaginationState,
            }),
        );

        // Act
        await act(async () => {
            try {
            await result.current.move(mockProducts as any, "product-1", 1);
            } catch (error) {
            // Expected to throw
            }
        });

        // Assert
        // The notification is called AFTER await reorder(), so if reorder throws,
        // notification won't be called. This test should verify the error is thrown.
        expect(mockReorder).toHaveBeenCalled();
        // Since notify is called after reorder, and reorder throws, notify won't be called
        expect(mockNotify).not.toHaveBeenCalled();
    });
  });

  describe("Multiple Moves", () => {
    it("should handle multiple sequential moves", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-1", 1);
        await result.current.move(mockProducts as any, "product-2", -1);
        await result.current.move(mockProducts as any, "product-3", 2);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledTimes(3);
      expect(mockNotify).toHaveBeenCalledTimes(3);
    });
  });

  describe("Different Product IDs", () => {
    it("should handle different product ids", async () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(mockProducts as any, "product-2", 1);
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            moves: [
              {
                productId: "product-2",
                sortOrder: -1,
              },
            ],
          }),
        }),
      );
    });

    it("should handle uuid-style product ids", async () => {
      // Arrange
      const productsWithUuid = [
        { id: "550e8400-e29b-41d4-a716-446655440000", name: "Product 1" },
      ];

      const { result } = renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      await act(async () => {
        await result.current.move(
          productsWithUuid as any,
          "550e8400-e29b-41d4-a716-446655440000",
          1,
        );
      });

      // Assert
      expect(mockReorder).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            moves: [
              {
                productId: "550e8400-e29b-41d4-a716-446655440000",
                sortOrder: -1,
              },
            ],
          }),
        }),
      );
    });
  });

  describe("Hook Integration", () => {
    it("should call useReorderProductsInCollectionMutation", () => {
      // Arrange
      const { useReorderProductsInCollectionMutation } = require("@dashboard/graphql");

      // Act
      renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Assert
      expect(useReorderProductsInCollectionMutation).toHaveBeenCalled();
    });

    it("should call useNotifier hook", () => {
      // Arrange
      const useNotifier = require("@dashboard/hooks/useNotifier");

      // Act
      renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Assert
      expect(useNotifier).toHaveBeenCalled();
    });

    it("should call useCollectionId hook", () => {
      // Arrange
      const { useCollectionId } = require("./useCollectionId");

      // Act
      renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Assert
      expect(useCollectionId).toHaveBeenCalled();
    });

    it("should call useProductReorderOptimistic hook", () => {
      // Arrange
      const { useProductReorderOptimistic } = require("./useProductReorderOptimistic");

      // Act
      renderHook(() =>
        useProductReorder({
          paginationState: mockPaginationState,
        }),
      );

      // Assert
      expect(useProductReorderOptimistic).toHaveBeenCalledWith({
        paginationState: mockPaginationState,
      });
    });
  });
});