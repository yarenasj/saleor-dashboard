/* eslint-disable @typescript-eslint/no-require-imports */
import { PaginationState } from "@dashboard/hooks/useLocalPaginator";
import { renderHook } from "@testing-library/react-hooks";

import { useProductReorderOptimistic } from "./useProductReorderOptimistic";

// Mock dependencies
const mockCollectionId = "collection-123";
const mockEdges = [
  {
    node: {
      id: "product-1",
      name: "Product 1",
      __typename: "Product" as const,
    },
    __typename: "ProductCountableEdge" as const,
  },
  {
    node: {
      id: "product-2",
      name: "Product 2",
      __typename: "Product" as const,
    },
    __typename: "ProductCountableEdge" as const,
  },
  {
    node: {
      id: "product-3",
      name: "Product 3",
      __typename: "Product" as const,
    },
    __typename: "ProductCountableEdge" as const,
  },
];

jest.mock("./useCollectionId", () => ({
  useCollectionId: jest.fn(),
}));

jest.mock("./useProductEdges", () => ({
  useProductEdges: jest.fn(),
}));

describe("useProductReorderOptimistic", () => {
  const mockPaginationState: PaginationState = {
    first: 10,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    const { useCollectionId } = require("./useCollectionId");
    const { useProductEdges } = require("./useProductEdges");

    useCollectionId.mockReturnValue(mockCollectionId);
    useProductEdges.mockReturnValue({ edges: mockEdges });
  });

  describe("createForDroppedItem", () => {
    it("should create optimistic response with reordered products", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [
        { id: "product-2", name: "Product 2" },
        { id: "product-1", name: "Product 1" },
        { id: "product-3", name: "Product 3" },
      ];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      expect(response).toHaveProperty("collectionReorderProducts");
      expect(response.collectionReorderProducts.collection.id).toBe(mockCollectionId);
      expect(response.collectionReorderProducts.collection.products.edges).toHaveLength(3);
    });

    it("should mark moved item with moved_ prefix", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [
        { id: "product-2", name: "Product 2" },
        { id: "product-1", name: "Product 1" },
        { id: "product-3", name: "Product 3" },
      ];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      const movedProduct = response.collectionReorderProducts.collection.products.edges.find(
        (edge: any) => edge.node.id === "moved_product-1",
      );

      expect(movedProduct).toBeDefined();
    });

    it("should not add prefix to non-moved items", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [
        { id: "product-2", name: "Product 2" },
        { id: "product-1", name: "Product 1" },
        { id: "product-3", name: "Product 3" },
      ];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      const edges = response.collectionReorderProducts.collection.products.edges;
      const product2 = edges.find((edge: any) => edge.node.id === "product-2");
      const product3 = edges.find((edge: any) => edge.node.id === "product-3");

      expect(product2).toBeDefined();
      expect(product3).toBeDefined();
      expect(product2.node.id).toBe("product-2");
      expect(product3.node.id).toBe("product-3");
    });

    it("should maintain correct order in optimistic response", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [
        { id: "product-3", name: "Product 3" },
        { id: "product-1", name: "Product 1" },
        { id: "product-2", name: "Product 2" },
      ];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-3");

      // Assert
      const edges = response.collectionReorderProducts.collection.products.edges;

      expect(edges[0].node.id).toBe("moved_product-3");
      expect(edges[1].node.id).toBe("product-1");
      expect(edges[2].node.id).toBe("product-2");
    });

    it("should filter out products not in edges", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [
        { id: "product-1", name: "Product 1" },
        { id: "product-999", name: "Product 999" }, // Not in edges
        { id: "product-2", name: "Product 2" },
      ];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      const edges = response.collectionReorderProducts.collection.products.edges;

      expect(edges).toHaveLength(2);
      expect(edges.find((edge: any) => edge.node.id === "product-999")).toBeUndefined();
    });

    it("should handle empty listAfterSort", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      // Act
      const response = result.current.createForDroppedItem([], "product-1");

      // Assert
      expect(response.collectionReorderProducts.collection.products.edges).toHaveLength(0);
    });

    it("should preserve edge properties", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [
        { id: "product-1", name: "Product 1" },
        { id: "product-2", name: "Product 2" },
      ];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      const edges = response.collectionReorderProducts.collection.products.edges;

      expect(edges[0]).toHaveProperty("__typename");
      expect(edges[0].node).toHaveProperty("__typename");
      expect(edges[0].node.name).toBe("Product 1");
    });
  });

  describe("Optimistic Response Structure", () => {
    it("should have correct __typename fields", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [{ id: "product-1", name: "Product 1" }];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      expect(response.__typename).toBe("Mutation");
      expect(response.collectionReorderProducts.__typename).toBe("CollectionReorderProducts");
      expect(response.collectionReorderProducts.collection.__typename).toBe("Collection");
      expect(response.collectionReorderProducts.collection.products.__typename).toBe(
        "ProductCountableConnection",
      );
    });

    it("should include pageInfo in response", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [{ id: "product-1", name: "Product 1" }];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      const pageInfo = response.collectionReorderProducts.collection.products.pageInfo;

      expect(pageInfo).toEqual({
        __typename: "PageInfo",
        endCursor: null,
        hasNextPage: false,
        hasPreviousPage: false,
        startCursor: null,
      });
    });

    it("should include empty errors array", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [{ id: "product-1", name: "Product 1" }];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      expect(response.collectionReorderProducts.errors).toEqual([]);
    });

    it("should use collection id from useCollectionId", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [{ id: "product-1", name: "Product 1" }];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      expect(response.collectionReorderProducts.collection.id).toBe(mockCollectionId);
    });
  });

  describe("Edge Cases", () => {
    it("should handle products not found in edges", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [
        { id: "non-existent-1", name: "Non Existent 1" },
        { id: "non-existent-2", name: "Non Existent 2" },
      ];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "non-existent-1");

      // Assert
      expect(response.collectionReorderProducts.collection.products.edges).toHaveLength(0);
    });

    it("should handle single product reorder", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [{ id: "product-1", name: "Product 1" }];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      expect(response.collectionReorderProducts.collection.products.edges).toHaveLength(1);
      expect(response.collectionReorderProducts.collection.products.edges[0].node.id).toBe(
        "moved_product-1",
      );
    });

    it("should handle all products being moved", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [
        { id: "product-3", name: "Product 3" },
        { id: "product-2", name: "Product 2" },
        { id: "product-1", name: "Product 1" },
      ];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-3");

      // Assert
      const edges = response.collectionReorderProducts.collection.products.edges;

      expect(edges).toHaveLength(3);
      expect(edges[0].node.id).toBe("moved_product-3");
      expect(edges[1].node.id).toBe("product-2");
      expect(edges[2].node.id).toBe("product-1");
    });

    it("should handle empty edges from useProductEdges", () => {
      // Arrange
      const { useProductEdges } = require("./useProductEdges");

      useProductEdges.mockReturnValue({ edges: [] });

      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [{ id: "product-1", name: "Product 1" }];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      expect(response.collectionReorderProducts.collection.products.edges).toHaveLength(0);
    });

    it("should handle null node in edges", () => {
      // Arrange
      const { useProductEdges } = require("./useProductEdges");

      useProductEdges.mockReturnValue({
        edges: [
          {
            node: null,
            __typename: "ProductCountableEdge",
          },
          ...mockEdges,
        ],
      });

      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [{ id: "product-1", name: "Product 1" }];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      // Should filter out null nodes
      expect(response.collectionReorderProducts.collection.products.edges.length).toBeGreaterThan(
        0,
      );
    });
  });

  describe("Pagination State Integration", () => {
    it("should call useProductEdges with pagination state", () => {
      // Arrange
      const { useProductEdges } = require("./useProductEdges");
      const customPaginationState: PaginationState = {
        first: 20,
        after: "cursor-abc",
      };

      // Act
      renderHook(() =>
        useProductReorderOptimistic({
          paginationState: customPaginationState,
        }),
      );

      // Assert
      expect(useProductEdges).toHaveBeenCalledWith({
        paginationState: customPaginationState,
      });
    });

    it("should work with last and before pagination", () => {
      // Arrange
      const { useProductEdges } = require("./useProductEdges");
      const customPaginationState: PaginationState = {
        last: 15,
        before: "cursor-before",
      };

      // Act
      renderHook(() =>
        useProductReorderOptimistic({
          paginationState: customPaginationState,
        }),
      );

      // Assert
      expect(useProductEdges).toHaveBeenCalledWith({
        paginationState: customPaginationState,
      });
    });
  });

  describe("Collection ID Integration", () => {
    it("should use collection id from useCollectionId", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [{ id: "product-1", name: "Product 1" }];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      expect(response.collectionReorderProducts.collection.id).toBe(mockCollectionId);
    });

    it("should handle different collection ids", () => {
      // Arrange
      const { useCollectionId } = require("./useCollectionId");
      const differentCollectionId = "collection-456";

      useCollectionId.mockReturnValue(differentCollectionId);

      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [{ id: "product-1", name: "Product 1" }];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      expect(response.collectionReorderProducts.collection.id).toBe(differentCollectionId);
    });
  });

  describe("Return Value", () => {
    it("should return createForDroppedItem function", () => {
      // Arrange & Act
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      // Assert
      expect(result.current.createForDroppedItem).toBeDefined();
      expect(typeof result.current.createForDroppedItem).toBe("function");
    });

    it("should return object with createForDroppedItem property", () => {
      // Arrange & Act
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      // Assert
      expect(result.current).toHaveProperty("createForDroppedItem");
    });
  });

  describe("Multiple Reorders", () => {
    it("should create different responses for different products", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort1 = [
        { id: "product-2", name: "Product 2" },
        { id: "product-1", name: "Product 1" },
        { id: "product-3", name: "Product 3" },
      ];

      const listAfterSort2 = [
        { id: "product-1", name: "Product 1" },
        { id: "product-3", name: "Product 3" },
        { id: "product-2", name: "Product 2" },
      ];

      // Act
      const response1 = result.current.createForDroppedItem(listAfterSort1 as any, "product-1");
      const response2 = result.current.createForDroppedItem(listAfterSort2 as any, "product-3");

      // Assert
      const edges1 = response1.collectionReorderProducts.collection.products.edges;
      const edges2 = response2.collectionReorderProducts.collection.products.edges;

      expect(edges1.find((e: any) => e.node.id === "moved_product-1")).toBeDefined();
      expect(edges2.find((e: any) => e.node.id === "moved_product-3")).toBeDefined();
    });

    it("should create independent responses", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [{ id: "product-1", name: "Product 1" }];

      // Act
      const response1 = result.current.createForDroppedItem(listAfterSort as any, "product-1");
      const response2 = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      expect(response1).not.toBe(response2);
      expect(response1).toEqual(response2);
    });
  });

  describe("Edge Mapping", () => {
    it("should map products to edges correctly", () => {
      // Arrange
      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [
        { id: "product-3", name: "Product 3" },
        { id: "product-2", name: "Product 2" },
        { id: "product-1", name: "Product 1" },
      ];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-2");

      // Assert
      const edges = response.collectionReorderProducts.collection.products.edges;

      expect(edges).toHaveLength(3);
      expect(edges[0].node.name).toBe("Product 3");
      expect(edges[1].node.id).toBe("moved_product-2");
      expect(edges[2].node.name).toBe("Product 1");
    });

    it("should preserve all node properties except id for moved item", () => {
      // Arrange
      const { useProductEdges } = require("./useProductEdges");
      const edgesWithMoreProps = [
        {
          node: {
            id: "product-1",
            name: "Product 1",
            description: "Description 1",
            price: 100,
            __typename: "Product" as const,
          },
          __typename: "ProductCountableEdge" as const,
        },
      ];

      useProductEdges.mockReturnValue({ edges: edgesWithMoreProps });

      const { result } = renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      const listAfterSort = [{ id: "product-1", name: "Product 1" }];

      // Act
      const response = result.current.createForDroppedItem(listAfterSort as any, "product-1");

      // Assert
      const movedEdge = response.collectionReorderProducts.collection.products.edges[0];

      expect(movedEdge.node.id).toBe("moved_product-1");
      expect(movedEdge.node.name).toBe("Product 1");
    });
  });

  describe("Hook Dependencies", () => {
    it("should call useCollectionId", () => {
      // Arrange
      const { useCollectionId } = require("./useCollectionId");

      // Act
      renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      // Assert
      expect(useCollectionId).toHaveBeenCalled();
    });

    it("should call useProductEdges", () => {
      // Arrange
      const { useProductEdges } = require("./useProductEdges");

      // Act
      renderHook(() =>
        useProductReorderOptimistic({
          paginationState: mockPaginationState,
        }),
      );

      // Assert
      expect(useProductEdges).toHaveBeenCalledWith({
        paginationState: mockPaginationState,
      });
    });
  });
});