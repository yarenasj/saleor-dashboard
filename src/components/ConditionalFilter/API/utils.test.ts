import { getFilterElement } from "./utils";

// Mocks minimalistas para los tipos usados
type FilterElement = { name: string; type?: string };
type FilterContainer = Array<FilterElement | string | any[]>;

describe("getFilterElement", () => {
  it("retorna el elemento si es válido", () => {
    const elem = { name: "foo", type: "bar" };
    const container: FilterContainer = [elem];

    expect(getFilterElement(container as any, 0)).toBe(elem);
  });

  it("lanza error si el elemento es undefined", () => {
    const container: FilterContainer = [undefined];

    expect(() => getFilterElement(container as any, 0))
      .toThrow("Unknown filter element used to create API handler");
  });

  it("lanza error si el elemento es string", () => {
    const container: FilterContainer = ["notAnElement"];

    expect(() => getFilterElement(container as any, 0))
      .toThrow("Unknown filter element used to create API handler");
  });

  it("lanza error si el elemento es array", () => {
    const container: FilterContainer = [[{ name: "nested" }]];
    
    expect(() => getFilterElement(container as any, 0))
      .toThrow("Unknown filter element used to create API handler");
  });
});