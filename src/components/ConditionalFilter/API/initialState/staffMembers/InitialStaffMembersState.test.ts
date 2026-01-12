import { InitialStaffMembersStateResponse } from "./InitialStaffMembersState";

describe("InitialStaffMembersStateResponse", () => {
  describe("empty", () => {
    it("should create empty state", () => {
      const state = InitialStaffMembersStateResponse.empty();

      expect(state.staffMemberStatus).toEqual([]);
    });
  });

  describe("filterByUrlToken", () => {
    it("should return token value when not loadable", () => {
      const state = new InitialStaffMembersStateResponse();
      const token = {
        name: "staffMemberStatus",
        value: "test-value",
        isLoadable: () => false,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual(["test-value"]);
    });

    it("should filter staffMemberStatus by slug", () => {
      const state = new InitialStaffMembersStateResponse([
        { label: "Active", value: "active", slug: "active" },
        { label: "Inactive", value: "inactive", slug: "inactive" },
      ]);
      const token = {
        name: "staffMemberStatus",
        value: ["active"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("active");
    });

    it("should return empty array for unknown field", () => {
      const state = new InitialStaffMembersStateResponse();
      const token = {
        name: "unknown",
        value: ["test"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should handle empty staffMemberStatus", () => {
      const state = new InitialStaffMembersStateResponse([]);
      const token = {
        name: "staffMemberStatus",
        value: ["active"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should handle items without slug", () => {
      const state = new InitialStaffMembersStateResponse([
        { label: "Active", value: "active", slug: null as any },
        { label: "Inactive", value: "inactive", slug: "inactive" },
      ]);
      const token = {
        name: "staffMemberStatus",
        value: ["active", "inactive"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("inactive");
    });

    it("should filter multiple values", () => {
      const state = new InitialStaffMembersStateResponse([
        { label: "Active", value: "active", slug: "active" },
        { label: "Inactive", value: "inactive", slug: "inactive" },
        { label: "Pending", value: "pending", slug: "pending" },
      ]);
      const token = {
        name: "staffMemberStatus",
        value: ["active", "pending"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(2);
    });

    it("should handle non-matching slugs", () => {
      const state = new InitialStaffMembersStateResponse([
        { label: "Active", value: "active", slug: "active" },
      ]);
      const token = {
        name: "staffMemberStatus",
        value: ["inactive"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });
  });
});
