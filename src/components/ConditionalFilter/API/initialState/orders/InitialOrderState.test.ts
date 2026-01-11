import { InitialOrderStateResponse } from "./InitialOrderState";

const makeOption = (slug: string) => ({
  label: slug.toUpperCase(),
  value: slug,
  slug,
});

describe("InitialOrderStateResponse", () => {
  it("empty() returns instance with all collections empty", () => {
    const empty = InitialOrderStateResponse.empty();

    expect(empty.paymentStatus).toEqual([]);
    expect(empty.status).toEqual([]);
    expect(empty.authorizeStatus).toEqual([]);
    expect(empty.chargeStatus).toEqual([]);
    expect(empty.channels).toEqual([]);
    expect(empty.isClickAndCollect).toEqual([]);
    expect(empty.isPreorder).toEqual([]);
    expect(empty.giftCardBought).toEqual([]);
    expect(empty.giftCardUsed).toEqual([]);
    expect(empty.created).toEqual([]);
    expect(empty.updatedAt).toEqual([]);
    expect(empty.ids).toEqual([]);
  });

  it("returns token value directly for date fields", () => {
    const state = InitialOrderStateResponse.empty();

    const tokenCreated = {
      name: "created",
      value: ["2024-01-01", "2024-01-31"],
      isLoadable: () => true,
    } as any;

    const tokenUpdated = {
      name: "updatedAt",
      value: "2024-02-01",
      isLoadable: () => true,
    } as any;

    expect(state.filterByUrlToken(tokenCreated)).toBe(tokenCreated.value);
    expect(state.filterByUrlToken(tokenUpdated)).toBe(tokenUpdated.value);
  });

  it("returns token value as array when token is not loadable", () => {
    const state = new InitialOrderStateResponse([], [], [], [], [makeOption("channel-a")]);

    const token = {
      name: "channels",
      value: "raw-value",
      isLoadable: () => false,
    } as any;

    const result = state.filterByUrlToken(token);

    expect(result).toEqual(["raw-value"]);
  });

  it("filters entry by slug when token is loadable", () => {
    const channels = [makeOption("channel-a"), makeOption("channel-b")];
    const state = new InitialOrderStateResponse([], [], [], [], channels);

    const token = {
      name: "channels",
      value: ["channel-b"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(makeOption("channel-b"));
  });

  it("returns empty array for unknown token name", () => {
    const state = new InitialOrderStateResponse([], [], [], [], [makeOption("channel-a")]);

    const token = {
      name: "unknown",
      value: ["channel-a"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toEqual([]);
  });
});
