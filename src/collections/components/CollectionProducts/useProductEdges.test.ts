/* eslint-disable @typescript-eslint/no-require-imports */
import { PaginationState } from "@dashboard/hooks/useLocalPaginator";
import { renderHook } from "@testing-library/react-hooks";

import { useProductEdges } from "./useProductEdges";

// Mock dependencies
const mockReadQuery = jest.fn();
const mockApolloClient = {
  readQuery: mockReadQuery,
  writeQuery: jest.fn(),
  cache: {},
};

jest.mock("@apollo/client", () => ({
  useApolloClient: jest.fn(),
  gql: jest.fn(x => x),
  ApolloClient: jest.fn(),
  InMemoryCache: jest.fn(),
}));

jest.mock("./useCollectionId", () => ({
  useCollectionId: jest.fn(),
}));

jest.mock("@dashboard/graphql", () => ({
  CollectionProductsDocument: "CollectionProductsDocument",
}));

const mockCollectionId = "collection-123";

describe("useProductEdges", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    const { useApolloClient } = require("@apollo/client");
    const { useCollectionId } = require("./useCollectionId");

    useApolloClient.mockReturnValue(mockApolloClient);
    useCollectionId.mockReturnValue(mockCollectionId);
  });

  describe("Reading Product Edges", () => {
    it("should return product edges from query data", () => {
      // Arrange
      const mockEdges = [
        { node: { id: "product-1", name: "Product 1" } },
        { node: { id: "product-2", name: "Product 2" } },
      ];

      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: mockEdges,
          },
        },
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      const { result } = renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(result.current.edges).toEqual(mockEdges);
    });

    it("should call readQuery with correct parameters", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 20,
        after: "cursor-abc",
      };

      // Act
      renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(mockReadQuery).toHaveBeenCalledWith({
        query: "CollectionProductsDocument",
        variables: {
          id: mockCollectionId,
          first: 20,
          after: "cursor-abc",
        },
      });
    });

    it("should include collection id in query variables", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(mockReadQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            id: mockCollectionId,
          }),
        }),
      );
    });

    it("should spread pagination state into variables", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 15,
        after: "cursor-xyz",
        before: undefined,
        last: undefined,
      };

      // Act
      renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(mockReadQuery).toHaveBeenCalledWith({
        query: "CollectionProductsDocument",
        variables: {
          id: mockCollectionId,
          first: 15,
          after: "cursor-xyz",
          before: undefined,
          last: undefined,
        },
      });
    });
  });

  describe("Empty and Null Cases", () => {
    it("should return empty array when no edges exist", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      const { result } = renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(result.current.edges).toEqual([]);
    });

    it("should return empty array when products is null", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: null,
        },
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      const { result } = renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(result.current.edges).toEqual([]);
    });

    it("should return empty array when collection is null", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: null,
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      const { result } = renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(result.current.edges).toEqual([]);
    });

    it("should return empty array when queryData is null", () => {
      // Arrange
      mockReadQuery.mockReturnValue(null);

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      const { result } = renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(result.current.edges).toEqual([]);
    });

    it("should return empty array when queryData is undefined", () => {
      // Arrange
      mockReadQuery.mockReturnValue(undefined);

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      const { result } = renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(result.current.edges).toEqual([]);
    });
  });

  describe("Pagination Variations", () => {
    it("should handle first pagination", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [{ node: { id: "product-1" } }],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 25,
      };

      // Act
      renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(mockReadQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            first: 25,
          }),
        }),
      );
    });

    it("should handle last and before pagination", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [{ node: { id: "product-1" } }],
          },
        },
      });

      const paginationState: PaginationState = {
        last: 30,
        before: "cursor-before",
      };

      // Act
      renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(mockReadQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            last: 30,
            before: "cursor-before",
          }),
        }),
      );
    });

    it("should handle first and after pagination", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [{ node: { id: "product-1" } }],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 50,
        after: "cursor-after",
      };

      // Act
      renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(mockReadQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            first: 50,
            after: "cursor-after",
          }),
        }),
      );
    });

    it("should handle empty pagination state", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [],
          },
        },
      });

      const paginationState: PaginationState = {};

      // Act
      renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(mockReadQuery).toHaveBeenCalledWith({
        query: "CollectionProductsDocument",
        variables: {
          id: mockCollectionId,
        },
      });
    });
  });

  describe("Multiple Edges", () => {
    it("should return multiple product edges", () => {
      // Arrange
      const mockEdges = [
        { node: { id: "product-1", name: "Product 1" } },
        { node: { id: "product-2", name: "Product 2" } },
        { node: { id: "product-3", name: "Product 3" } },
        { node: { id: "product-4", name: "Product 4" } },
      ];

      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: mockEdges,
          },
        },
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      const { result } = renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(result.current.edges).toHaveLength(4);
      expect(result.current.edges).toEqual(mockEdges);
    });

    it("should return single product edge", () => {
      // Arrange
      const mockEdges = [{ node: { id: "product-1", name: "Product 1" } }];

      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: mockEdges,
          },
        },
      });

      const paginationState: PaginationState = {
        first: 1,
      };

      // Act
      const { result } = renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(result.current.edges).toHaveLength(1);
      expect(result.current.edges[0]).toEqual(mockEdges[0]);
    });
  });

  describe("Collection ID Integration", () => {
    it("should use collection id from useCollectionId hook", () => {
      // Arrange
      const { useCollectionId } = require("./useCollectionId");
      const customCollectionId = "custom-collection-456";

      useCollectionId.mockReturnValue(customCollectionId);

      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(mockReadQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            id: customCollectionId,
          }),
        }),
      );
    });

    it("should handle undefined collection id", () => {
      // Arrange
      const { useCollectionId } = require("./useCollectionId");

      useCollectionId.mockReturnValue(undefined);

      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(mockReadQuery).toHaveBeenCalledWith(
        expect.objectContaining({
          variables: expect.objectContaining({
            id: undefined,
          }),
        }),
      );
    });
  });

  describe("Apollo Client Integration", () => {
    it("should use Apollo client from useApolloClient hook", () => {
      // Arrange
      const { useApolloClient } = require("@apollo/client");

      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(useApolloClient).toHaveBeenCalled();
    });

    it("should call client.readQuery", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(mockReadQuery).toHaveBeenCalledTimes(1);
    });
  });

  describe("Return Value", () => {
    it("should return object with edges property", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      const { result } = renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(result.current).toHaveProperty("edges");
      expect(Array.isArray(result.current.edges)).toBe(true);
    });

    it("should return edges as array", () => {
      // Arrange
      mockReadQuery.mockReturnValue({
        collection: {
          products: {
            edges: [{ node: { id: "product-1" } }],
          },
        },
      });

      const paginationState: PaginationState = {
        first: 10,
      };

      // Act
      const { result } = renderHook(() =>
        useProductEdges({
          paginationState,
        }),
      );

      // Assert
      expect(Array.isArray(result.current.edges)).toBe(true);
      expect(result.current.edges).toHaveLength(1);
    });
  });
});