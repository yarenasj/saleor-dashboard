/* eslint-disable @typescript-eslint/no-require-imports */
import { renderHook } from "@testing-library/react-hooks";

import { useProductEdges } from "./useProductEdges";

// Mocks
jest.mock("@apollo/client", () => ({
  useApolloClient: jest.fn(),
  gql: jest.fn(str => str), 
}));
jest.mock("./useCollectionId", () => ({
  useCollectionId: jest.fn(),
}));

const mockUseApolloClient = require("@apollo/client").useApolloClient;
const mockUseCollectionId = require("./useCollectionId").useCollectionId;

const mockClient = { readQuery: jest.fn() };

const fakePagination = { first: 10, after: null };

const fakeEdgesResult = [
  { node: { id: "p1", name: "Product 1" } },
  { node: { id: "p2", name: "Product 2" } },
];

beforeEach(() => {
  jest.clearAllMocks();
  mockUseApolloClient.mockReturnValue(mockClient);
  mockUseCollectionId.mockReturnValue("COLL123");
});

// --- Tests ---
describe("useProductEdges", () => {
  it("retorna los edges si readQuery trae datos de productos", () => {
    mockClient.readQuery.mockReturnValue({
      collection: {
        products: {
          edges: fakeEdgesResult,
        },
      },
    });

    const { result } = renderHook(() =>
      useProductEdges({ paginationState: fakePagination }),
    );

    expect(mockClient.readQuery).toHaveBeenCalledWith({
      query: expect.anything(),
      variables: { id: "COLL123", ...fakePagination },
    });
    expect(result.current.edges).toEqual(fakeEdgesResult);
  });

  it("retorna array vacío si collection/products/edges es undefined", () => {
    mockClient.readQuery.mockReturnValue({});

    const { result } = renderHook(() =>
      useProductEdges({ paginationState: fakePagination }),
    );

    expect(result.current.edges).toEqual([]);
  });

  it("retorna array vacío si readQuery devuelve null/undefined", () => {
    mockClient.readQuery.mockReturnValue(undefined);

    const { result } = renderHook(() =>
      useProductEdges({ paginationState: fakePagination }),
    );
    
    expect(result.current.edges).toEqual([]);
  });
});