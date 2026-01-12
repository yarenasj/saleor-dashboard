import { InitialProductTypesStateResponse } from "./InitialProductTypesState";

describe("InitialProductTypesStateResponse", () => {
  describe("empty", () => {
    it("should create empty state", () => {
      const state = InitialProductTypesStateResponse.empty();

      expect(state.typeOfProduct).toEqual([]);
      expect(state.configurable).toEqual([]);
    });
  });

  describe("filterByUrlToken", () => {
    it("should return token value when not loadable", () => {
      const state = new InitialProductTypesStateResponse();
      const token = { name: "typeOfProduct", value: "test-value", isLoadable: () => false } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual(["test-value"]);
    });

    it("should filter typeOfProduct by slug", () => {
      const state = new InitialProductTypesStateResponse(
        [
          { label: "Type 1", value: "1", slug: "type-1" },
          { label: "Type 2", value: "2", slug: "type-2" },
        ],
        [],
      );
      const token = {
        name: "typeOfProduct",
        value: ["type-1"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("type-1");
    });

    it("should filter configurable by slug", () => {
      const state = new InitialProductTypesStateResponse(
        [],
        [
          { label: "Configurable", value: "true", slug: "configurable" },
          { label: "Simple", value: "false", slug: "simple" },
        ],
      );
      const token = {
        name: "configurable",
        value: ["configurable"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("configurable");
    });

    it("should return empty array for unknown field", () => {
      const state = new InitialProductTypesStateResponse();
      const token = {
        name: "unknown",
        value: ["test"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should handle empty arrays", () => {
      const state = new InitialProductTypesStateResponse([], []);
      const token = {
        name: "typeOfProduct",
        value: ["type-1"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should handle items without slug", () => {
      const state = new InitialProductTypesStateResponse(
        [
          { label: "Type 1", value: "1", slug: null as any },
          { label: "Type 2", value: "2", slug: "type-2" },
        ],
        [],
      );
      const token = {
        name: "typeOfProduct",
        value: ["type-1", "type-2"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("type-2");
    });

    it("should filter multiple values", () => {
      const state = new InitialProductTypesStateResponse(
        [
          { label: "Type 1", value: "1", slug: "type-1" },
          { label: "Type 2", value: "2", slug: "type-2" },
          { label: "Type 3", value: "3", slug: "type-3" },
        ],
        [],
      );
      const token = {
        name: "typeOfProduct",
        value: ["type-1", "type-3"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(2);
    });
  });
});
