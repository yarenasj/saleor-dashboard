import { InitialCollectionStateResponse } from "./InitialCollectionState";

describe("InitialCollectionStateResponse", () => {
  const makeOption = (slug: string) => ({
    label: slug.toUpperCase(),
    value: slug,
    slug,
  });

  it("empty() returns instance with all collections empty", () => {
    const empty = InitialCollectionStateResponse.empty();

    expect(empty.channel).toEqual([]);
    expect(empty.published).toEqual([]);
    expect(empty.metadata).toEqual([]);
  });

  it("returns token value as array when token is not loadable", () => {
    const state = new InitialCollectionStateResponse([makeOption("channel-a")]);

    const token = {
      name: "channel",
      value: "raw-value",
      isLoadable: () => false,
    } as any;

    const result = state.filterByUrlToken(token);

    expect(result).toEqual(["raw-value"]);
  });

  it("filters entry by slug when token is loadable with array value", () => {
    const channel = [makeOption("channel-a"), makeOption("channel-b")];
    const state = new InitialCollectionStateResponse(channel);

    const token = {
      name: "channel",
      value: ["channel-b"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(makeOption("channel-b"));
  });

  it("filters entry by slug when token is loadable with single value", () => {
    const channel = [makeOption("channel-a"), makeOption("channel-b")];
    const state = new InitialCollectionStateResponse(channel);

    const token = {
      name: "channel",
      value: "channel-a",
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(makeOption("channel-a"));
  });

  it("returns empty array for unknown token name", () => {
    const state = new InitialCollectionStateResponse([makeOption("channel-a")]);

    const token = {
      name: "unknown",
      value: ["channel-a"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toEqual([]);
  });
});
