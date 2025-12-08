import {
  createInitialAttributeState,
  createInitialCollectionState,
  createInitialOrderState,
  createInitialPageState,
  createInitialProductStateFromData,
  createInitialVoucherState,
  mergeInitialProductsStateReferenceAttributes,
} from "./helpers";

// --- Mocks ---
jest.mock("../Handler", () => ({
  createOptionsFromAPI: jest.fn((edges: any[]) =>
    edges.map((edge: any) => ({
      label: edge.node?.name ?? edge.node?.label ?? "",
      value: edge.node?.value ?? edge.node?.id ?? "",
      slug: edge.node?.slug ?? ""
    }))
  )
}));

jest.mock("../../constants", () => ({
  createBooleanOptions: jest.fn(() => [{ label: "Yes", value: "true", slug: "true" }, { label: "No", value: "false", slug: "false" }])
}));

// --- createInitialProductStateFromData ---
describe("createInitialProductStateFromData", () => {
  it("construye el channel filtrado", () => {
    const mockData = [
      {
        data: {
          channels: [
            { id: "1", name: "Can1", slug: "s1" },
            { id: "2", name: "Can2", slug: "s2" }
          ]
        }
      }
    ] as any;
    const result = createInitialProductStateFromData(mockData, ["s2"]);

    expect(result.channel).toEqual([{ label: "Can2", value: "2", slug: "s2" }]);
  });

  it("construye collection y category usando createOptionsFromAPI", () => {
    const mockData = [
      { data: { collections: { edges: [{ node: { name: "Col", id: "3", slug: "sc" } }] } } },
      { data: { categories: { edges: [{ node: { name: "Cat", id: "4", slug: "s4" } }] } } }
    ] as any;
    const result = createInitialProductStateFromData(mockData, []);

    expect(result.collection[0]).toMatchObject({ label: "Col", value: "3", slug: "sc" });
    expect(result.category[0]).toMatchObject({ label: "Cat", value: "4", slug: "s4" });
  });

  it("construye atributos (BOOLEAN y NO BOOLEAN)", () => {
    const mockData = [{
      data: {
        attributes: {
          edges: [
            {
              node: {
                slug: "attr1",
                id: "id1",
                name: "Atributo",
                inputType: "BOOLEAN",
                choices: { edges: [] },
              }
            },
            {
              node: {
                slug: "attr2",
                id: "id2",
                name: "Otro",
                inputType: "DROPDOWN",
                choices: { edges: [{ node: { label: "A", value: "a", slug: "sA" } }] },
              }
            }
          ]
        }
      }
    }] as any;
    const result = createInitialProductStateFromData(mockData, []);

    expect(result.attribute.attr1.inputType).toBe("BOOLEAN");
    expect(result.attribute.attr2.inputType).toBe("DROPDOWN");
    expect(result.attribute.attr2.choices[0]).toMatchObject({ label: "A", value: "a", slug: "sA" });
  });
});

// --- mergeInitialProductsStateReferenceAttributes ---
describe("mergeInitialProductsStateReferenceAttributes", () => {
  it("hace merge de choices en atributo si existe el slug", () => {
    const initialState = {
      attribute: {
        refTest: {
          choices: [],
          slug: "refTest",
          value: "val",
          label: "refTest",
          inputType: "REFERENCE"
        }
      }
    } as any;
    const refChoices = [{ slug: "refTest", itemOptions: [{ label: "Opt", value: "1", slug: "1" }] }];
    const merged = mergeInitialProductsStateReferenceAttributes(initialState, refChoices);

    expect(merged.attribute.refTest.choices).toMatchObject([{ label: "Opt", value: "1", slug: "1" }]);
  });

  it("no rompe si el slug no está en attribute", () => {
    const initialState = { attribute: {} } as any;

    expect(() => mergeInitialProductsStateReferenceAttributes(initialState, [{ slug: "no", itemOptions: [] }])).not.toThrow();
  });
});

// --- createInitialOrderState ---
describe("createInitialOrderState", () => {
  it("carga channels del query", () => {
    const mockData = [{
      data: {
        channels: [
          { id: "1", name: "Canal1", slug: "slug1" }
        ]
      }
    }] as any;
    const result = createInitialOrderState(mockData);

    expect(result.channels[0]).toMatchObject({ label: "Canal1", value: "1", slug: "slug1" });
  });
});

// --- createInitialVoucherState ---
describe("createInitialVoucherState", () => {
  it("carga channels del query", () => {
    const mockData = [{
      data: {
        channels: [
          { id: "2", name: "Canal2", slug: "slug2" }
        ]
      }
    }] as any;
    const result = createInitialVoucherState(mockData);

    expect(result.channels[0]).toMatchObject({ label: "Canal2", value: "2", slug: "slug2" });
  });
});

// --- createInitialPageState ---
describe("createInitialPageState", () => {
  it("carga pageTypes del query", () => {
    const mockData = [{
      data: {
        pageTypes: {
          edges: [{ node: { name: "PagetypeA", id: "9", slug: "sl9" } }]
        }
      }
    }] as any;
    const result = createInitialPageState(mockData);

    expect(result.pageTypes[0]).toMatchObject({ label: "PagetypeA", value: "9", slug: "sl9" });
  });
});

// --- createInitialCollectionState ---
describe("createInitialCollectionState", () => {
  it("carga channel filtrado según slugs", () => {
    const mockData = [{
      data: {
        channels: [
          { id: "4", name: "C4", slug: "slug1" }
        ]
      }
    }] as any;
    const result = createInitialCollectionState(mockData, ["slug1"]);

    expect(result.channel[0]).toMatchObject({ label: "C4", value: "4", slug: "slug1" });
  });
});

// --- createInitialAttributeState ---
describe("createInitialAttributeState", () => {
  it("carga channels del query", () => {
    const mockData = [{
      data: {
        channels: [
          { id: "3", name: "Canal3", slug: "slug3" }
        ]
      }
    }] as any;
    const result = createInitialAttributeState(mockData);
    
    expect(result.channels[0]).toMatchObject({ label: "Canal3", value: "3", slug: "slug3" });
  });
});