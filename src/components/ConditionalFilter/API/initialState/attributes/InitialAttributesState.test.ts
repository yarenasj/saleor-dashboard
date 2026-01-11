import { ItemOption } from "../../../FilterElement/ConditionValue";
import { InitialAttributesStateResponse } from "./InitialAttributesState";

describe("InitialAttributesStateResponse", () => {
  const makeOption = (slug: string): ItemOption => ({
    label: slug.toUpperCase(),
    value: slug,
    slug,
  });

  it("empty() returns instance with all collections empty", () => {
    const empty = InitialAttributesStateResponse.empty();

    expect(empty.channels).toEqual([]);
    expect(empty.attributeTypes).toEqual([]);
    expect(empty.filterableInStorefront).toEqual([]);
    expect(empty.isVariantOnly).toEqual([]);
    expect(empty.valueRequired).toEqual([]);
    expect(empty.visibleInStorefront).toEqual([]);
  });

  it("returns token value as array when token is not loadable", () => {
    const state = new InitialAttributesStateResponse([makeOption("channel-a")]);

    const token = {
      name: "channel",
      value: "raw-value",
      isLoadable: () => false,
    } as any;

    const result = state.filterByUrlToken(token);

    expect(result).toEqual(["raw-value"]);
  });

  it("filters entry by slug when token is loadable", () => {
    const channels = [makeOption("channel-a"), makeOption("channel-b")];
    const state = new InitialAttributesStateResponse(channels);

    const token = {
      name: "channel",
      value: ["channel-b"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as ItemOption[];

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(makeOption("channel-b"));
  });

  it("returns empty array for unknown token name", () => {
    const state = new InitialAttributesStateResponse([makeOption("channel-a")]);

    const token = {
      name: "unknown",
      value: ["channel-a"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as ItemOption[];

    expect(result).toEqual([]);
  });
});
