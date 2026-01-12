import { InitialPageStateResponse } from "./InitialPageState";

describe("InitialPageStateResponse", () => {
  describe("empty", () => {
    it("should create empty state", () => {
      const state = InitialPageStateResponse.empty();

      expect(state.pageTypes).toEqual([]);
    });
  });

  describe("filterByUrlToken", () => {
    it("should return token value when not loadable", () => {
      const state = new InitialPageStateResponse();
      const token = { name: "pageTypes", value: "test-value", isLoadable: () => false } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual(["test-value"]);
    });

    it("should filter pageTypes by slug", () => {
      const state = new InitialPageStateResponse([
        { label: "Type 1", value: "1", slug: "type-1" },
        { label: "Type 2", value: "2", slug: "type-2" },
        { label: "Type 3", value: "3", slug: "type-3" },
      ]);
      const token = {
        name: "pageTypes",
        value: ["type-1", "type-3"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(2);
      expect(result[0].slug).toBe("type-1");
      expect(result[1].slug).toBe("type-3");
    });

    it("should return empty array for unknown field", () => {
      const state = new InitialPageStateResponse();
      const token = {
        name: "unknown",
        value: ["test"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should handle empty pageTypes", () => {
      const state = new InitialPageStateResponse([]);
      const token = {
        name: "pageTypes",
        value: ["type-1"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should handle items without slug", () => {
      const state = new InitialPageStateResponse([
        { label: "Type 1", value: "1", slug: null as any },
        { label: "Type 2", value: "2", slug: "type-2" },
      ]);
      const token = {
        name: "pageTypes",
        value: ["type-1", "type-2"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("type-2");
    });

    it("should handle single value in array", () => {
      const state = new InitialPageStateResponse([
        { label: "Type 1", value: "1", slug: "type-1" },
      ]);
      const token = {
        name: "pageTypes",
        value: ["type-1"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("type-1");
    });

    it("should filter out non-matching slugs", () => {
      const state = new InitialPageStateResponse([
        { label: "Type 1", value: "1", slug: "type-1" },
        { label: "Type 2", value: "2", slug: "type-2" },
      ]);
      const token = {
        name: "pageTypes",
        value: ["type-3", "type-4"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });
  });
});
