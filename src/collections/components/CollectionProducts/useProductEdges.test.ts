import { renderHook } from "@testing-library/react-hooks";
import { useApolloClient } from "@apollo/client";

import { useProductEdges } from "./useProductEdges";
import { useCollectionId } from "./useCollectionId";
import { CollectionProductsDocument } from "@dashboard/graphql";

jest.mock("@apollo/client", () => {
  const actual = jest.requireActual("@apollo/client");

  return {
    __esModule: true,
    ...actual,
    useApolloClient: jest.fn(),
  };
});

jest.mock("./useCollectionId", () => ({
  useCollectionId: jest.fn(),
}));

jest.mock("@dashboard/graphql", () => ({
  CollectionProductsDocument: {} as any,
}));

const mockedUseApolloClient = useApolloClient as jest.MockedFunction<typeof useApolloClient>;
const mockedUseCollectionId = useCollectionId as jest.MockedFunction<typeof useCollectionId>;

describe("useProductEdges", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("reads edges from apollo cache using collection id and pagination", () => {
    const client = {
      readQuery: jest.fn().mockReturnValue({
        collection: {
          products: {
            edges: [{ node: { id: "p1" } }, { node: { id: "p2" } }],
          },
        },
      }),
    };

    mockedUseApolloClient.mockReturnValue(client as any);
    mockedUseCollectionId.mockReturnValue("col-1");

    const paginationState = { first: 10, after: "cursor" } as any;

    const { result } = renderHook(() => useProductEdges({ paginationState }));

    expect(client.readQuery).toHaveBeenCalledWith({
      query: CollectionProductsDocument,
      variables: {
        id: "col-1",
        ...paginationState,
      },
    });

    expect(result.current.edges).toHaveLength(2);
    expect(result.current.edges[0].node.id).toBe("p1");
  });

  it("returns empty array when query data is missing", () => {
    const client = {
      readQuery: jest.fn().mockReturnValue(null),
    };

    mockedUseApolloClient.mockReturnValue(client as any);
    mockedUseCollectionId.mockReturnValue("col-1");

    const { result } = renderHook(() =>
      useProductEdges({ paginationState: { first: 10 } as any }),
    );

    expect(result.current.edges).toEqual([]);
  });
});
