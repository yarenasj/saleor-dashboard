/* eslint-disable @typescript-eslint/no-require-imports */
import { renderHook } from "@testing-library/react-hooks";

import { useProductReorderOptimistic } from "./useProductReorderOptimistic";

// Mock de los hooks usados internamente
jest.mock("./useCollectionId", () => ({
  useCollectionId: jest.fn(),
}));
jest.mock("./useProductEdges", () => ({
  useProductEdges: jest.fn(),
}));

function productFactory(id: string): any {
  return {
    __typename: "Product" as const,
    id,
    name: "Producto " + id,
    productType: {
      __typename: "ProductType" as const,
      id: "pt" + id,
      name: "Tipo " + id,
    },
    thumbnail: {
      __typename: "Image" as const,
      url: "https://dummyimage.com/100x100/000/fff&text=" + id,
    },
    channelListings: [],
  };
}

const exampleEdge = (id: string) => ({
  node: productFactory(id),
  cursor: "cursor-" + id
});
const exampleEdges = [exampleEdge("1"), exampleEdge("2"), exampleEdge("3")];

describe("useProductReorderOptimistic", () => {
  beforeEach(() => {
    require("./useCollectionId").useCollectionId.mockReturnValue("col123");
    require("./useProductEdges").useProductEdges.mockImplementation(() => ({
      edges: exampleEdges,
    }));
  });

  it("devuelve respuesta optimista donde solo el producto movido cambia su id", () => {
    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: {} as any })
    );
    // Ahora usamos products FULL
    const listAfterSort = [
      productFactory("2"),
      productFactory("1"),
      productFactory("3"),
    ];

    const response = result.current.createForDroppedItem(listAfterSort, "2");
    const reorderedEdges = response.collectionReorderProducts.collection.products.edges;

    expect(reorderedEdges[0].node.id).toBe("moved_2"); // El que fue reordenado cambia su id
    expect(reorderedEdges[1].node.id).toBe("1"); // otros quedan igual
    expect(reorderedEdges[2].node.id).toBe("3");
  });

  it("utiliza el id de colección proveniente del hook useCollectionId", () => {
    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: {} as any })
    );
    const listFull = [
      productFactory("1"),
      productFactory("2"),
      productFactory("3"),
    ];
    const response = result.current.createForDroppedItem(listFull, "3");

    expect(response.collectionReorderProducts.collection.id).toBe("col123");
  });

  it("devuelve response con los mismos edges si el id activo no está en la lista", () => {
    const { result } = renderHook(() =>
      useProductReorderOptimistic({ paginationState: {} as any })
    );
    const listFull = [
      productFactory("1"),
      productFactory("2"),
      productFactory("3"),
    ];
    const response = result.current.createForDroppedItem(listFull, "999"); // id inexistente en edges
    const reorderedEdges = response.collectionReorderProducts.collection.products.edges;
    
    expect(reorderedEdges[0].node.id).toBe("1");
    expect(reorderedEdges[1].node.id).toBe("2");
    expect(reorderedEdges[2].node.id).toBe("3");
  });
});