import { PaginationState } from "@dashboard/hooks/useLocalPaginator";
import { renderHook } from "@testing-library/react-hooks";

import { useCollectionId } from "./useCollectionId";
import { useProductEdges } from "./useProductEdges";
import { useProductReorderOptimistic } from "./useProductReorderOptimistic";

jest.mock("./useCollectionId");
jest.mock("./useProductEdges");

describe("useProductReorderOptimistic", () => {
  const mockPaginationState: PaginationState = {
    first: 10,
    after: null,
    last: null,
    before: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useCollectionId as jest.Mock).mockReturnValue("collection-1");
  });

  it("should create optimistic response for dropped item", () => {
    const mockEdges = [
      { node: { id: "1", name: "Product 1" } },
      { node: { id: "2", name: "Product 2" } },
      { node: { id: "3", name: "Product 3" } },
    ];

    (useProductEdges as jest.Mock).mockReturnValue({ edges: mockEdges });

    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: mockPaginationState }),
    );

    const listAfterSort = [
      { id: "2", name: "Product 2" },
      { id: "1", name: "Product 1" },
      { id: "3", name: "Product 3" },
    ];

    const optimisticResponse = result.current.createForDroppedItem(listAfterSort as any, "1");

    expect(optimisticResponse).toHaveProperty("collectionReorderProducts");
    expect(optimisticResponse.collectionReorderProducts).toHaveProperty("collection");
  });

  it("should mark moved item with moved_ prefix", () => {
    const mockEdges = [
      { node: { id: "1", name: "Product 1" } },
      { node: { id: "2", name: "Product 2" } },
    ];

    (useProductEdges as jest.Mock).mockReturnValue({ edges: mockEdges });

    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: mockPaginationState }),
    );

    const listAfterSort = [
      { id: "2", name: "Product 2" },
      { id: "1", name: "Product 1" },
    ];

    const optimisticResponse = result.current.createForDroppedItem(listAfterSort as any, "1");

    const edges = optimisticResponse.collectionReorderProducts.collection.products.edges;
    const movedEdge = edges.find((edge: any) => edge.node.id.startsWith("moved_"));

    expect(movedEdge).toBeDefined();
    expect(movedEdge.node.id).toBe("moved_1");
  });

  it("should preserve non-moved items", () => {
    const mockEdges = [
      { node: { id: "1", name: "Product 1" } },
      { node: { id: "2", name: "Product 2" } },
    ];

    (useProductEdges as jest.Mock).mockReturnValue({ edges: mockEdges });

    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: mockPaginationState }),
    );

    const listAfterSort = [
      { id: "2", name: "Product 2" },
      { id: "1", name: "Product 1" },
    ];

    const optimisticResponse = result.current.createForDroppedItem(listAfterSort as any, "1");

    const edges = optimisticResponse.collectionReorderProducts.collection.products.edges;
    const nonMovedEdge = edges.find((edge: any) => edge.node.id === "2");

    expect(nonMovedEdge).toBeDefined();
    expect(nonMovedEdge.node.id).toBe("2");
  });

  it("should use collection id from useCollectionId", () => {
    (useCollectionId as jest.Mock).mockReturnValue("custom-collection-id");
    (useProductEdges as jest.Mock).mockReturnValue({ edges: [] });

    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: mockPaginationState }),
    );

    const optimisticResponse = result.current.createForDroppedItem([], "1");

    expect(optimisticResponse.collectionReorderProducts.collection.id).toBe("custom-collection-id");
  });

  it("should handle empty edges", () => {
    (useProductEdges as jest.Mock).mockReturnValue({ edges: [] });

    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: mockPaginationState }),
    );

    const optimisticResponse = result.current.createForDroppedItem([], "1");

    expect(optimisticResponse.collectionReorderProducts.collection.products.edges).toEqual([]);
  });

  it("should include correct typename", () => {
    (useProductEdges as jest.Mock).mockReturnValue({ edges: [] });

    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: mockPaginationState }),
    );

    const optimisticResponse = result.current.createForDroppedItem([], "1");

    expect(optimisticResponse.__typename).toBe("Mutation");
    expect(optimisticResponse.collectionReorderProducts.__typename).toBe(
      "CollectionReorderProducts",
    );
    expect(optimisticResponse.collectionReorderProducts.collection.__typename).toBe("Collection");
  });

  it("should include empty errors array", () => {
    (useProductEdges as jest.Mock).mockReturnValue({ edges: [] });

    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: mockPaginationState }),
    );

    const optimisticResponse = result.current.createForDroppedItem([], "1");

    expect(optimisticResponse.collectionReorderProducts.errors).toEqual([]);
  });

  it("should filter out products not in edges", () => {
    const mockEdges = [{ node: { id: "1", name: "Product 1" } }];

    (useProductEdges as jest.Mock).mockReturnValue({ edges: mockEdges });

    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: mockPaginationState }),
    );

    const listAfterSort = [
      { id: "1", name: "Product 1" },
      { id: "2", name: "Product 2" },
      { id: "3", name: "Product 3" },
    ];

    const optimisticResponse = result.current.createForDroppedItem(listAfterSort as any, "1");

    const edges = optimisticResponse.collectionReorderProducts.collection.products.edges;

    expect(edges).toHaveLength(1);
  });

  it("should handle products in different order", () => {
    const mockEdges = [
      { node: { id: "1" } },
      { node: { id: "2" } },
      { node: { id: "3" } },
    ];

    (useProductEdges as jest.Mock).mockReturnValue({ edges: mockEdges });

    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: mockPaginationState }),
    );

    const listAfterSort = [{ id: "3" }, { id: "1" }, { id: "2" }];

    const optimisticResponse = result.current.createForDroppedItem(listAfterSort as any, "3");

    const edges = optimisticResponse.collectionReorderProducts.collection.products.edges;

    expect(edges).toHaveLength(3);
    expect(edges[0].node.id).toBe("moved_3");
    expect(edges[1].node.id).toBe("1");
    expect(edges[2].node.id).toBe("2");
  });
});
