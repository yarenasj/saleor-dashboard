import { InitialProductTypesStateResponse } from "./InitialProductTypesState";

const makeOption = (slug: string) => ({
  label: slug.toUpperCase(),
  value: slug,
  slug,
});

describe("InitialProductTypesStateResponse", () => {
  it("empty() returns instance with all collections empty", () => {
    const empty = InitialProductTypesStateResponse.empty();

    expect(empty.typeOfProduct).toEqual([]);
    expect(empty.configurable).toEqual([]);
  });

  it("returns token value as array when token is not loadable", () => {
    const state = new InitialProductTypesStateResponse([makeOption("simple")]);

    const token = {
      name: "typeOfProduct",
      value: "raw-value",
      isLoadable: () => false,
    } as any;

    const result = state.filterByUrlToken(token);

    expect(result).toEqual(["raw-value"]);
  });

  it("filters entry by slug when token is loadable", () => {
    const types = [makeOption("simple"), makeOption("configurable")];
    const state = new InitialProductTypesStateResponse(types);

    const token = {
      name: "typeOfProduct",
      value: ["configurable"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(makeOption("configurable"));
  });

  it("returns empty array for unknown token name", () => {
    const state = new InitialProductTypesStateResponse([makeOption("simple")]);

    const token = {
      name: "unknown",
      value: ["simple"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toEqual([]);
  });
});
