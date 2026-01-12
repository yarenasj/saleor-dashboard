import { useApolloClient } from "@apollo/client";
import { CollectionProductsDocument } from "@dashboard/graphql";
import { PaginationState } from "@dashboard/hooks/useLocalPaginator";
import { renderHook } from "@testing-library/react-hooks";

import { useCollectionId } from "./useCollectionId";
import { useProductEdges } from "./useProductEdges";

jest.mock("@apollo/client");
jest.mock("./useCollectionId");

describe("useProductEdges", () => {
  const mockReadQuery = jest.fn();
  const mockClient = {
    readQuery: mockReadQuery,
  };
  const mockPaginationState: PaginationState = {
    first: 10,
    after: null,
    last: null,
    before: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useApolloClient as jest.Mock).mockReturnValue(mockClient);
    (useCollectionId as jest.Mock).mockReturnValue("collection-1");
  });

  it("should return edges from query data", () => {
    const mockEdges = [
      { node: { id: "1", name: "Product 1" } },
      { node: { id: "2", name: "Product 2" } },
    ];

    mockReadQuery.mockReturnValue({
      collection: {
        products: {
          edges: mockEdges,
        },
      },
    });

    const { result } = renderHook(() =>
      useProductEdges({ paginationState: mockPaginationState }),
    );

    expect(result.current.edges).toEqual(mockEdges);
  });

  it("should return empty array when no data", () => {
    mockReadQuery.mockReturnValue(null);

    const { result } = renderHook(() =>
      useProductEdges({ paginationState: mockPaginationState }),
    );

    expect(result.current.edges).toEqual([]);
  });

  it("should return empty array when collection is null", () => {
    mockReadQuery.mockReturnValue({
      collection: null,
    });

    const { result } = renderHook(() =>
      useProductEdges({ paginationState: mockPaginationState }),
    );

    expect(result.current.edges).toEqual([]);
  });

  it("should return empty array when products is null", () => {
    mockReadQuery.mockReturnValue({
      collection: {
        products: null,
      },
    });

    const { result } = renderHook(() =>
      useProductEdges({ paginationState: mockPaginationState }),
    );

    expect(result.current.edges).toEqual([]);
  });

  it("should call readQuery with correct variables", () => {
    mockReadQuery.mockReturnValue({
      collection: {
        products: {
          edges: [],
        },
      },
    });

    renderHook(() => useProductEdges({ paginationState: mockPaginationState }));

    expect(mockReadQuery).toHaveBeenCalledWith({
      query: CollectionProductsDocument,
      variables: {
        id: "collection-1",
        ...mockPaginationState,
      },
    });
  });

  it("should use collection id from useCollectionId", () => {
    (useCollectionId as jest.Mock).mockReturnValue("custom-collection-id");
    mockReadQuery.mockReturnValue({
      collection: {
        products: {
          edges: [],
        },
      },
    });

    renderHook(() => useProductEdges({ paginationState: mockPaginationState }));

    expect(mockReadQuery).toHaveBeenCalledWith({
      query: CollectionProductsDocument,
      variables: {
        id: "custom-collection-id",
        ...mockPaginationState,
      },
    });
  });

  it("should handle different pagination states", () => {
    const customPaginationState: PaginationState = {
      first: null,
      after: null,
      last: 20,
      before: "cursor-123",
    };

    mockReadQuery.mockReturnValue({
      collection: {
        products: {
          edges: [],
        },
      },
    });

    renderHook(() => useProductEdges({ paginationState: customPaginationState }));

    expect(mockReadQuery).toHaveBeenCalledWith({
      query: CollectionProductsDocument,
      variables: {
        id: "collection-1",
        ...customPaginationState,
      },
    });
  });

  it("should return edges when edges array exists", () => {
    const mockEdges = [
      { node: { id: "1" } },
      { node: { id: "2" } },
      { node: { id: "3" } },
    ];

    mockReadQuery.mockReturnValue({
      collection: {
        products: {
          edges: mockEdges,
        },
      },
    });

    const { result } = renderHook(() =>
      useProductEdges({ paginationState: mockPaginationState }),
    );

    expect(result.current.edges).toHaveLength(3);
  });
});
