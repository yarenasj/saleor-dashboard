import { InitialStaffMembersStateResponse } from "./InitialStaffMembersState";

const makeOption = (slug: string) => ({
  label: slug.toUpperCase(),
  value: slug,
  slug,
});

describe("InitialStaffMembersStateResponse", () => {
  it("empty() returns instance with staffMemberStatus empty", () => {
    const empty = InitialStaffMembersStateResponse.empty();

    expect(empty.staffMemberStatus).toEqual([]);
  });

  it("returns token value as array when token is not loadable", () => {
    const state = new InitialStaffMembersStateResponse([makeOption("active")]);

    const token = {
      name: "staffMemberStatus",
      value: "raw-value",
      isLoadable: () => false,
    } as any;

    const result = state.filterByUrlToken(token);

    expect(result).toEqual(["raw-value"]);
  });

  it("filters entry by slug when token is loadable", () => {
    const options = [makeOption("active"), makeOption("deactivated")];
    const state = new InitialStaffMembersStateResponse(options);

    const token = {
      name: "staffMemberStatus",
      value: ["deactivated"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(makeOption("deactivated"));
  });

  it("returns empty array for unknown token name", () => {
    const state = new InitialStaffMembersStateResponse([makeOption("active")]);

    const token = {
      name: "unknown",
      value: ["active"],
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toEqual([]);
  });
});
