import { InitialVouchersStateResponse } from "./InitialVouchersState";

const makeOption = (slug: string) => ({
  label: slug.toUpperCase(),
  value: slug,
  slug,
});

describe("InitialVouchersStateResponse", () => {
  it("empty() returns instance with all collections empty", () => {
    const empty = InitialVouchersStateResponse.empty();

    expect(empty.channels).toEqual([]);
    expect(empty.discountType).toEqual([]);
    expect(empty.voucherStatus).toEqual([]);
  });

  it("returns token value directly for date fields", () => {
    const state = InitialVouchersStateResponse.empty();

    const token = {
      name: "started",
      value: ["2024-01-01", "2024-01-31"],
      isLoadable: () => true,
    } as any;

    expect(state.filterByUrlToken(token)).toBe(token.value);
  });

  it("returns token value as array when token is not loadable", () => {
    const state = new InitialVouchersStateResponse([makeOption("channel-a")]);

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
    const state = new InitialVouchersStateResponse(channels);

    const token = {
      name: "channel",
      value: ["channel-b"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(makeOption("channel-b"));
  });

  it("returns empty array for unknown token name", () => {
    const state = new InitialVouchersStateResponse([makeOption("channel-a")]);

    const token = {
      name: "unknown",
      value: ["channel-a"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toEqual([]);
  });
});
