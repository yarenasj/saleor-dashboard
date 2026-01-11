import { InitialPageStateResponse } from "./InitialPageState";

const makeOption = (slug: string) => ({
  label: slug.toUpperCase(),
  value: slug,
  slug,
});

describe("InitialPageStateResponse", () => {
  it("empty() returns instance with pageTypes empty", () => {
    const empty = InitialPageStateResponse.empty();

    expect(empty.pageTypes).toEqual([]);
  });

  it("returns token value as array when token is not loadable", () => {
    const state = new InitialPageStateResponse([makeOption("page-type-a")]);

    const token = {
      name: "pageTypes",
      value: "raw-value",
      isLoadable: () => false,
    } as any;

    const result = state.filterByUrlToken(token);

    expect(result).toEqual(["raw-value"]);
  });

  it("filters entry by slug when token is loadable", () => {
    const pageTypes = [makeOption("type-a"), makeOption("type-b")];
    const state = new InitialPageStateResponse(pageTypes);

    const token = {
      name: "pageTypes",
      value: ["type-b"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(makeOption("type-b"));
  });

  it("returns empty array for unknown token name", () => {
    const state = new InitialPageStateResponse([makeOption("type-a")]);

    const token = {
      name: "unknown",
      value: ["type-a"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toEqual([]);
  });
});
