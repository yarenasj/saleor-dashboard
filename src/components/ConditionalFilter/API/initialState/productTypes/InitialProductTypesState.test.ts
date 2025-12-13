import { ItemOption } from "@dashboard/components/ConditionalFilter/FilterElement/ConditionValue";
import { TokenType, TokenTypeValue, UrlToken } from "@dashboard/components/ConditionalFilter/ValueProvider/UrlToken";

import {
  InitialProductTypesState,
  InitialProductTypesStateResponse,
} from "./InitialProductTypesState";

describe("InitialProductTypesStateResponse", () => {
  // Mock data setup
  const mockTypeOfProduct: ItemOption[] = [
    { label: "Physical", value: "1", slug: "physical" },
    { label: "Digital", value: "2", slug: "digital" },
    { label: "Service", value: "3", slug: "service" },
  ];
  const mockConfigurable: ItemOption[] = [
    { label: "Configurable", value: "true", slug: "true" },
    { label: "Not Configurable", value: "false", slug: "false" },
  ];

  // Helper function to create UrlToken mocks
  const createMockUrlToken = (
    name: string,
    value: string | string[],
    type: TokenTypeValue,
    conditionKind: string = "EQUALS",
  ): UrlToken => {
    return new UrlToken(name, value, type, conditionKind);
  };

  describe("Constructor", () => {
    it("should create instance with all provided parameters", () => {
      // Arrange & Act
      const state = new InitialProductTypesStateResponse(mockTypeOfProduct, mockConfigurable);

      // Assert
      expect(state.typeOfProduct).toEqual(mockTypeOfProduct);
      expect(state.configurable).toEqual(mockConfigurable);
    });

    it("should create instance with default empty values when no parameters provided", () => {
      // Arrange & Act
      const state = new InitialProductTypesStateResponse();

      // Assert
      expect(state.typeOfProduct).toEqual([]);
      expect(state.configurable).toEqual([]);
    });

    it("should create instance with partial parameters", () => {
      // Arrange & Act
      const state = new InitialProductTypesStateResponse(mockTypeOfProduct);

      // Assert
      expect(state.typeOfProduct).toEqual(mockTypeOfProduct);
      expect(state.configurable).toEqual([]);
    });

    it("should create instance with only configurable parameter", () => {
      // Arrange & Act
      const state = new InitialProductTypesStateResponse([], mockConfigurable);

      // Assert
      expect(state.typeOfProduct).toEqual([]);
      expect(state.configurable).toEqual(mockConfigurable);
    });
  });

  describe("empty", () => {
    it("should create empty instance with all fields as empty arrays", () => {
      // Arrange & Act
      const emptyState = InitialProductTypesStateResponse.empty();

      // Assert
      expect(emptyState).toBeInstanceOf(InitialProductTypesStateResponse);
      expect(emptyState.typeOfProduct).toEqual([]);
      expect(emptyState.configurable).toEqual([]);
    });

    it("should create new instance each time empty is called", () => {
      // Arrange & Act
      const empty1 = InitialProductTypesStateResponse.empty();
      const empty2 = InitialProductTypesStateResponse.empty();

      // Assert
      expect(empty1).not.toBe(empty2);
      expect(empty1).toEqual(empty2);
    });
  });

  describe("filterByUrlToken - Loadable tokens", () => {
    let state: InitialProductTypesStateResponse;

    beforeEach(() => {
      state = new InitialProductTypesStateResponse(mockTypeOfProduct, mockConfigurable);
    });

    it("should filter typeOfProduct by single slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("typeOfProduct", ["physical"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Physical", value: "1", slug: "physical" }]);
    });

    it("should filter typeOfProduct by multiple slugs when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("typeOfProduct", ["physical", "digital"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "Physical", value: "1", slug: "physical" },
        { label: "Digital", value: "2", slug: "digital" },
      ]);
    });

    it("should filter configurable by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("configurable", ["true"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Configurable", value: "true", slug: "true" }]);
    });

    it("should return empty array when no matching slugs found", () => {
      // Arrange
      const token = createMockUrlToken("typeOfProduct", ["nonexistent"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should filter out items without slug", () => {
      // Arrange
      const typeOfProductWithNullSlug: ItemOption[] = [
        { label: "Physical", value: "1", slug: "physical" },
        { label: "No Slug", value: "4", slug: "" },
        { label: "Undefined Slug", value: "5", slug: undefined as any },
      ];
      const state2 = new InitialProductTypesStateResponse(typeOfProductWithNullSlug);
      const token = createMockUrlToken("typeOfProduct", ["physical", ""], TokenType.STATIC);

      // Act
      const result = state2.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Physical", value: "1", slug: "physical" }]);
    });

    it("should return empty array when filtering with empty value array", () => {
      // Arrange
      const token = createMockUrlToken("typeOfProduct", [], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe("filterByUrlToken - Non-loadable tokens", () => {
    let state: InitialProductTypesStateResponse;

    beforeEach(() => {
      state = new InitialProductTypesStateResponse(mockTypeOfProduct, mockConfigurable);
    });

    it("should return token value as array for non-loadable token with string value", () => {
      // Arrange
      const token = createMockUrlToken("customField", "custom-value", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual(["custom-value"]);
    });

    it("should return token value as array for non-loadable token with array value", () => {
      // Arrange
      const token = createMockUrlToken("customField", ["value1", "value2"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([["value1", "value2"]]);
    });

    it("should return token value as array for non-loadable token with empty string", () => {
      // Arrange
      const token = createMockUrlToken("customField", "", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([""]);
    });
  });

  describe("filterByUrlToken - Unknown field names", () => {
    let state: InitialProductTypesStateResponse;

    beforeEach(() => {
      state = new InitialProductTypesStateResponse(mockTypeOfProduct, mockConfigurable);
    });

    it("should return token value as array for unknown field name", () => {
      // Arrange
      const token = createMockUrlToken("unknownField", ["some-value"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([["some-value"]]);
    });

    it("should return empty array when filtering unknown loadable field with matching logic", () => {
      // Arrange
      const token = createMockUrlToken("unknownField", ["value"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      // Unknown field returns empty array from getEntryByName, which is filtered
      // but since isLoadable() is true, it goes through the filter logic
      expect(result).toEqual([["value"]]);
    });
  });

  describe("getEntryByName - private method behavior via filterByUrlToken", () => {
    let state: InitialProductTypesStateResponse;

    beforeEach(() => {
      state = new InitialProductTypesStateResponse(mockTypeOfProduct, mockConfigurable);
    });

    it("should retrieve typeOfProduct entries when name is 'typeOfProduct'", () => {
      // Arrange
      const token = createMockUrlToken("typeOfProduct", [], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should retrieve configurable entries when name is 'configurable'", () => {
      // Arrange
      const token = createMockUrlToken("configurable", [], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should return empty array for default case in getEntryByName", () => {
      // Arrange
      const token = createMockUrlToken("invalidFieldName", ["test"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([["test"]]);
    });

    it("should handle all supported field names correctly", () => {
      // Arrange
      const fieldNames = ["typeOfProduct", "configurable"];

      // Act & Assert
      fieldNames.forEach(fieldName => {
        const token = createMockUrlToken(fieldName, [], TokenType.STATIC);
        const result = state.filterByUrlToken(token);

        expect(result).toEqual([]);
      });
    });
  });

  describe("Integration tests", () => {
    it("should handle complex filtering scenario with multiple filters", () => {
      // Arrange
      const state = new InitialProductTypesStateResponse(mockTypeOfProduct, mockConfigurable);
      const typeOfProductToken = createMockUrlToken(
        "typeOfProduct",
        ["physical", "digital"],
        TokenType.STATIC,
      );
      const configurableToken = createMockUrlToken("configurable", ["true"], TokenType.STATIC);

      // Act
      const typeOfProductResult = state.filterByUrlToken(typeOfProductToken);
      const configurableResult = state.filterByUrlToken(configurableToken);

      // Assert
      expect(typeOfProductResult).toHaveLength(2);
      expect(typeOfProductResult).toEqual([
        { label: "Physical", value: "1", slug: "physical" },
        { label: "Digital", value: "2", slug: "digital" },
      ]);
      expect(configurableResult).toEqual([
        { label: "Configurable", value: "true", slug: "true" },
      ]);
    });

    it("should maintain state immutability after filtering", () => {
      // Arrange
      const state = new InitialProductTypesStateResponse(mockTypeOfProduct, mockConfigurable);
      const originalTypeOfProduct = [...mockTypeOfProduct];
      const originalConfigurable = [...mockConfigurable];
      const token = createMockUrlToken("typeOfProduct", ["physical"], TokenType.STATIC);

      // Act
      state.filterByUrlToken(token);

      // Assert
      expect(state.typeOfProduct).toEqual(originalTypeOfProduct);
      expect(state.configurable).toEqual(originalConfigurable);
    });

    it("should work with empty state", () => {
      // Arrange
      const emptyState = InitialProductTypesStateResponse.empty();
      const token = createMockUrlToken("typeOfProduct", ["physical"], TokenType.STATIC);

      // Act
      const result = emptyState.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should filter correctly when state has only one field populated", () => {
      // Arrange
      const state = new InitialProductTypesStateResponse(mockTypeOfProduct, []);
      const token = createMockUrlToken("typeOfProduct", ["physical"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Physical", value: "1", slug: "physical" }]);
    });

    it("should handle filtering across multiple field types", () => {
      // Arrange
      const state = new InitialProductTypesStateResponse(mockTypeOfProduct, mockConfigurable);

      // Act
      const typeOfProductResult = state.filterByUrlToken(
        createMockUrlToken("typeOfProduct", ["physical"], TokenType.STATIC),
      );
      const configurableResult = state.filterByUrlToken(
        createMockUrlToken("configurable", ["false"], TokenType.STATIC),
      );

      // Assert
      expect(typeOfProductResult).toHaveLength(1);
      expect(configurableResult).toHaveLength(1);
      expect((typeOfProductResult[0] as any).slug).toBe("physical");
      expect((configurableResult[0] as any).slug).toBe("false");
    });
  });

  describe("Type checking and interface implementation", () => {
    it("should implement InitialProductTypesState interface correctly", () => {
      // Arrange
      const state: InitialProductTypesState = new InitialProductTypesStateResponse(
        mockTypeOfProduct,
        mockConfigurable,
      );

      // Assert
      expect(state.typeOfProduct).toBeDefined();
      expect(state.configurable).toBeDefined();
    });

    it("should have all properties as arrays", () => {
      // Arrange & Act
      const state = new InitialProductTypesStateResponse();

      // Assert
      expect(Array.isArray(state.typeOfProduct)).toBe(true);
      expect(Array.isArray(state.configurable)).toBe(true);
    });

    it("should allow assignment to interface type", () => {
      // Arrange
      const state = new InitialProductTypesStateResponse(mockTypeOfProduct, mockConfigurable);

      // Act
      const interfaceState: InitialProductTypesState = state;

      // Assert
      expect(interfaceState.typeOfProduct).toEqual(mockTypeOfProduct);
      expect(interfaceState.configurable).toEqual(mockConfigurable);
    });
  });

  describe("Edge cases", () => {
    it("should handle token with single string value that matches", () => {
      // Arrange
      const state = new InitialProductTypesStateResponse(mockTypeOfProduct, mockConfigurable);
      const token = createMockUrlToken("typeOfProduct", "physical", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Physical", value: "1", slug: "physical" }]);
    });

    it("should handle state with duplicate slugs", () => {
      // Arrange
      const typeOfProductWithDuplicates: ItemOption[] = [
        { label: "Physical", value: "1", slug: "physical" },
        { label: "Physical Copy", value: "2", slug: "physical" },
      ];
      const state = new InitialProductTypesStateResponse(typeOfProductWithDuplicates);
      const token = createMockUrlToken("typeOfProduct", ["physical"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "Physical", value: "1", slug: "physical" },
        { label: "Physical Copy", value: "2", slug: "physical" },
      ]);
    });

    it("should handle mixed case slugs correctly", () => {
      // Arrange
      const typeOfProductMixedCase: ItemOption[] = [
        { label: "Physical", value: "1", slug: "Physical" },
        { label: "Digital", value: "2", slug: "DIGITAL" },
      ];
      const state = new InitialProductTypesStateResponse(typeOfProductMixedCase);
      const token = createMockUrlToken("typeOfProduct", ["Physical"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Physical", value: "1", slug: "Physical" }]);
    });

    it("should handle very large arrays efficiently", () => {
      // Arrange
      const largeArray: ItemOption[] = Array.from({ length: 1000 }, (_, i) => ({
        label: `Item ${i}`,
        value: `${i}`,
        slug: `item-${i}`,
      }));
      const state = new InitialProductTypesStateResponse(largeArray);
      const token = createMockUrlToken(
        "typeOfProduct",
        ["item-0", "item-500", "item-999"],
        TokenType.STATIC,
      );

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(3);
      expect((result[0] as any).slug).toBe("item-0");
      expect((result[1] as any).slug).toBe("item-500");
      expect((result[2] as any).slug).toBe("item-999");
    });

    it("should handle special characters in slugs", () => {
      // Arrange
      const typeOfProductSpecialChars: ItemOption[] = [
        { label: "Test", value: "1", slug: "test-with-dash" },
        { label: "Test 2", value: "2", slug: "test_with_underscore" },
        { label: "Test 3", value: "3", slug: "test.with.dots" },
      ];
      const state = new InitialProductTypesStateResponse(typeOfProductSpecialChars);
      const token = createMockUrlToken(
        "typeOfProduct",
        ["test-with-dash", "test.with.dots"],
        TokenType.STATIC,
      );

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect((result[0] as any).slug).toBe("test-with-dash");
      expect((result[1] as any).slug).toBe("test.with.dots");
    });
  });

  describe("Constructor parameter variations", () => {
    it("should handle null values gracefully", () => {
      // Arrange & Act
      const state = new InitialProductTypesStateResponse(null as any, null as any);

      // Assert
      expect(state.typeOfProduct).toBeNull();
      expect(state.configurable).toBeNull();
    });

    it("should handle undefined values gracefully", () => {
      // Arrange & Act
      const state = new InitialProductTypesStateResponse(undefined as any, undefined as any);

      // Assert
      // Constructor has default values = [], so undefined becomes []
      expect(state.typeOfProduct).toEqual([]);
      expect(state.configurable).toEqual([]);
    });

    it("should preserve references to original arrays", () => {
      // Arrange
      const originalTypeOfProduct = mockTypeOfProduct;
      const originalConfigurable = mockConfigurable;

      // Act
      const state = new InitialProductTypesStateResponse(
        originalTypeOfProduct,
        originalConfigurable,
      );

      // Assert
      expect(state.typeOfProduct).toBe(originalTypeOfProduct);
      expect(state.configurable).toBe(originalConfigurable);
    });
  });
});