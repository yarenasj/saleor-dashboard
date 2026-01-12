import { InitialProductStateResponse } from "./InitialProductStateResponse";

describe("InitialProductStateResponse", () => {
  describe("empty", () => {
    it("should create empty state", () => {
      const state = InitialProductStateResponse.empty();

      expect(state.category).toEqual([]);
      expect(state.attribute).toEqual({});
      expect(state.channel).toEqual([]);
      expect(state.collection).toEqual([]);
      expect(state.productType).toEqual([]);
      expect(state.isAvailable).toEqual([]);
      expect(state.isPublished).toEqual([]);
      expect(state.isVisibleInListing).toEqual([]);
      expect(state.hasCategory).toEqual([]);
      expect(state.giftCard).toEqual([]);
    });
  });

  describe("attributeByName", () => {
    it("should return attribute by name", () => {
      const attribute = {
        choices: [],
        inputType: "TEXT" as any,
        label: "Color",
        slug: "color",
        value: "1",
      };
      const state = new InitialProductStateResponse(
        [],
        { color: attribute },
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        [],
      );

      const result = state.attributeByName("color");

      expect(result).toBe(attribute);
    });

    it("should return undefined for non-existent attribute", () => {
      const state = InitialProductStateResponse.empty();

      const result = state.attributeByName("non-existent");

      expect(result).toBeUndefined();
    });
  });

  describe("filterByUrlToken", () => {
    it("should return date value for date fields", () => {
      const state = InitialProductStateResponse.empty();
      const token = { 
        name: "created", 
        value: "2024-01-01", 
        isLoadable: () => true,
        isAttribute: () => false,
        hasDynamicValues: () => false,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toBe("2024-01-01");
    });

    it("should return numeric value for numeric fields", () => {
      const state = InitialProductStateResponse.empty();
      const token = { 
        name: "numberOfOrders", 
        value: "10", 
        isLoadable: () => true,
        isAttribute: () => false,
        hasDynamicValues: () => false,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toBe("10");
    });

    it("should return token value when not loadable", () => {
      const state = InitialProductStateResponse.empty();
      const token = { 
        name: "category", 
        value: "test-value", 
        isLoadable: () => false,
        isAttribute: () => false,
        hasDynamicValues: () => false,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual(["test-value"]);
    });

    it("should filter category by slug", () => {
      const state = new InitialProductStateResponse(
        [
          { label: "Category 1", value: "1", slug: "category-1" },
          { label: "Category 2", value: "2", slug: "category-2" },
        ],
        {},
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        [],
      );
      const token = {
        name: "category",
        value: ["category-1"],
        isLoadable: () => true,
        isAttribute: () => false,
        hasDynamicValues: () => false,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("category-1");
    });

    it("should handle attribute with BOOLEAN input type", () => {
      const attribute = {
        choices: [],
        inputType: "BOOLEAN" as any,
        label: "Is Featured",
        slug: "is-featured",
        value: "1",
      };
      const state = new InitialProductStateResponse(
        [],
        { "is-featured": attribute },
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        [],
      );
      const token = {
        name: "is-featured",
        value: "true",
        isLoadable: () => true,
        isAttribute: () => true,
        hasDynamicValues: () => false,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toBeDefined();
    });

    it("should handle attribute with REFERENCE input type", () => {
      const attribute = {
        choices: [
          { label: "Ref 1", value: "ref-1", slug: "ref-1" },
          { label: "Ref 2", value: "ref-2", slug: "ref-2" },
        ],
        inputType: "REFERENCE" as any,
        label: "Reference",
        slug: "reference",
        value: "1",
      };
      const state = new InitialProductStateResponse(
        [],
        { reference: attribute },
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        [],
      );
      const token = {
        name: "reference",
        value: ["ref-1"],
        isLoadable: () => true,
        isAttribute: () => true,
        hasDynamicValues: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("ref-1");
    });

    it("should handle attribute with non-reference dynamic values", () => {
      const attribute = {
        choices: [
          { label: "Choice 1", value: "choice-1", slug: "slug-1" },
          { label: "Choice 2", value: "choice-2", slug: "slug-2" },
        ],
        inputType: "SELECT" as any,
        label: "Select",
        slug: "select",
        value: "1",
      };
      const state = new InitialProductStateResponse(
        [],
        { select: attribute },
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        [],
      );
      const token = {
        name: "select",
        value: ["choice-1"],
        isLoadable: () => true,
        isAttribute: () => true,
        hasDynamicValues: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).value).toBe("choice-1");
    });

    it("should filter collection by slug", () => {
      const state = new InitialProductStateResponse(
        [],
        {},
        [],
        [
          { label: "Collection 1", value: "1", slug: "collection-1" },
          { label: "Collection 2", value: "2", slug: "collection-2" },
        ],
        [],
        [],
        [],
        [],
        [],
        [],
      );
      const token = {
        name: "collection",
        value: ["collection-1"],
        isLoadable: () => true,
        isAttribute: () => false,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("collection-1");
    });

    it("should filter productType by slug", () => {
      const state = new InitialProductStateResponse(
        [],
        {},
        [],
        [],
        [
          { label: "Type 1", value: "1", slug: "type-1" },
          { label: "Type 2", value: "2", slug: "type-2" },
        ],
        [],
        [],
        [],
        [],
        [],
      );
      const token = {
        name: "productType",
        value: ["type-1"],
        isLoadable: () => true,
        isAttribute: () => false,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("type-1");
    });

    it("should filter channel by slug", () => {
      const state = new InitialProductStateResponse(
        [],
        {},
        [
          { label: "Channel 1", value: "1", slug: "channel-1" },
          { label: "Channel 2", value: "2", slug: "channel-2" },
        ],
        [],
        [],
        [],
        [],
        [],
        [],
        [],
      );
      const token = {
        name: "channel",
        value: ["channel-1"],
        isLoadable: () => true,
        isAttribute: () => false,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("channel-1");
    });

    it("should return empty array for unknown field", () => {
      const state = InitialProductStateResponse.empty();
      const token = {
        name: "unknown",
        value: ["test"],
        isLoadable: () => true,
        isAttribute: () => false,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });
  });
});
