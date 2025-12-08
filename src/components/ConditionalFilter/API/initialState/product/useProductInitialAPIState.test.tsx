import { act,renderHook } from "@testing-library/react-hooks";

import { useProductInitialAPIState } from "./useProductInitialAPIState";

// Mocks -----------------------------------------
const queryMock = jest.fn();

jest.mock("@apollo/client", () => {
  const actual = jest.requireActual("@apollo/client");

  return {
    ...actual,
    useApolloClient: () => ({
      query: queryMock,
    }),
    gql: (literals: any, ...args: any[]) => literals || args,
  };
});

jest.mock("../helpers", () => ({
  createInitialProductStateFromData: jest.fn().mockImplementation((_, __) => ({
    category: ["cat-mock"],
    attribute: {
      "ref-product": {
        choices: [],
        inputType: "REFERENCE",
        label: "Product Reference",
        slug: "ref-product",
        value: "",
        entityType: "PRODUCT", // o AttributeEntityTypeEnum.PRODUCT si es importado
      }
    },
    channel: [],
    collection: [],
    productType: [],
    isAvailable: [],
    isPublished: [],
    isVisibleInListing: [],
    hasCategory: [],
    giftCard: [],
  })),
  mergeInitialProductsStateReferenceAttributes: jest.fn(
    (s, rc) => ({
      ...s,
      attribute: {
        ...s.attribute,
        refMerged: rc
      }
    })
  ),
}));

jest.mock("../../Handler", () => ({
  createOptionsFromAPI: jest.fn(edges => edges.map(e => e.node.name)),
  createAttributeProductVariantOptionsFromAPI: jest.fn(edges => edges.map(e => e.node.variant)),
}));

// -----------------------------------------------

describe("useProductInitialAPIState", () => {
  beforeEach(() => {
    queryMock.mockReset();
    queryMock.mockImplementation(() => Promise.resolve({ data: {} }));
  });

  it("devuelve estructura inicial correcta", () => {
    const { result } = renderHook(() => useProductInitialAPIState());
    // El valor inicial de .category es []

    expect(result.current.data.category).toEqual([]);
    expect(result.current.loading).toBe(true);
    expect(typeof result.current.fetchQueries).toBe("function");
  });

  it("fetchQueries ejecuta las queries para category y collection y actualiza data/loading", async () => {
    queryMock
      .mockResolvedValueOnce({ data: { categories: { edges: [{ node: { name: "TestCat" } }] } } })
      .mockResolvedValueOnce({ data: { collections: { edges: [{ node: { name: "Col" } }] } } });

    const { result } = renderHook(() => useProductInitialAPIState());

    await act(async () => {
      // categories+collections (el resto vacío para este test)
      await result.current.fetchQueries({
        category: ["cat1"],
        collection: ["col1"],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      });
    });

    // loading debe estar en false
    expect(result.current.loading).toBe(false);
    // El mock inicial genera ["cat-mock"], pero si tu mock createInitialProductStateFromData retornara lo de la query sí deberías verificar el nuevo valor
    expect(result.current.data.category).toEqual(["cat-mock"]);
    expect(queryMock).toHaveBeenCalledTimes(2);
  });

  it("fetchQueries ejecuta queries para referencia PRODUCT y hace merge", async () => {
    // Mock para la query de referencia de producto
    queryMock.mockResolvedValue({ data: { products: { edges: [{ node: { name: "ProdX" } }] } } });

    const { result } = renderHook(() => useProductInitialAPIState());

    await act(async () => {
      await result.current.fetchQueries({
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {
          "ref-product": ["value1", "value2"],
        },
      });
    });

    expect(queryMock).toHaveBeenCalled();
    expect(result.current.data.attribute).toHaveProperty("refMerged");
  });

  it("no lanza error aunque ningún campo tenga datos", async () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    await act(async () => {
      await result.current.fetchQueries({
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      });
    });

    expect(result.current.data.category).toBeDefined();
    expect(result.current.loading).toBe(false);
  });
});