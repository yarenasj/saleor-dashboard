import { renderHook } from "@testing-library/react-hooks";

import { useProductReorderOptimistic } from "./useProductReorderOptimistic";
import { useCollectionId } from "./useCollectionId";
import { useProductEdges } from "./useProductEdges";

jest.mock("./useCollectionId", () => ({
  useCollectionId: jest.fn(),
}));

jest.mock("./useProductEdges", () => ({
  useProductEdges: jest.fn(),
}));

const mockedUseCollectionId = useCollectionId as jest.MockedFunction<typeof useCollectionId>;
const mockedUseProductEdges = useProductEdges as jest.MockedFunction<typeof useProductEdges>;

describe("useProductReorderOptimistic", () => {
  beforeEach(() => {
    jest.resetAllMocks();

    mockedUseCollectionId.mockReturnValue("col-1");
    mockedUseProductEdges.mockReturnValue({
      edges: [
        { node: { id: "p1" } },
        { node: { id: "p2" } },
        { node: { id: "p3" } },
      ],
    } as any);
  });

  it("creates optimistic response with moved item id updated", () => {
    const paginationState = { first: 10 } as any;

    const { result } = renderHook(() => useProductReorderOptimistic({ paginationState }));

    const listAfterSort = [
      { id: "p2" },
      { id: "p1" },
      { id: "p3" },
    ] as any;

    const response = result.current.createForDroppedItem(listAfterSort, "p1") as any;

    expect(response.collectionReorderProducts.collection.id).toBe("col-1");

    const edges = response.collectionReorderProducts.collection.products.edges;

    expect(edges.map((e: any) => e.node.id)).toEqual(["p2", "moved_p1", "p3"]);
  });
});
