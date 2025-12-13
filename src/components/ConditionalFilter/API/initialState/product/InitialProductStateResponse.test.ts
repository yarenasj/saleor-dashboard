import { AttributeEntityTypeEnum, AttributeInputTypeEnum } from "@dashboard/graphql";

import { createBooleanOption } from "../../../constants";
import { AttributeInputType } from "../../../FilterElement/ConditionOptions";
import { ItemOption } from "../../../FilterElement/ConditionValue";
import { TokenType, TokenTypeValue, UrlToken } from "../../../ValueProvider/UrlToken";
import {
  AttributeDTO,
  InitialProductState,
  InitialProductStateResponse,
} from "./InitialProductStateResponse";

// Mock dependencies
jest.mock("../../../constants", () => ({
  createBooleanOption: jest.fn((value: boolean, type: string) => ({
    label: value ? "True" : "False",
    value: value.toString(),
    type,
  })),
}));

describe("InitialProductStateResponse", () => {
  // Mock data setup
  const mockCategories: ItemOption[] = [
    { label: "Electronics", value: "1", slug: "electronics" },
    { label: "Books", value: "2", slug: "books" },
    { label: "Clothing", value: "3", slug: "clothing" },
  ];
  const mockCollections: ItemOption[] = [
    { label: "Summer Sale", value: "col-1", slug: "summer-sale" },
    { label: "Winter Collection", value: "col-2", slug: "winter-collection" },
  ];
  const mockProductTypes: ItemOption[] = [
    { label: "Physical", value: "pt-1", slug: "physical" },
    { label: "Digital", value: "pt-2", slug: "digital" },
  ];
  const mockChannels: ItemOption[] = [
    { label: "US Channel", value: "ch-1", slug: "us-channel" },
    { label: "EU Channel", value: "ch-2", slug: "eu-channel" },
  ];
  const mockAttributes: Record<string, AttributeDTO> = {
    color: {
      choices: [
        { label: "Red", value: "red", slug: "red" },
        { label: "Blue", value: "blue", slug: "blue" },
        { label: "Green", value: "green", slug: "green" },
      ],
      inputType: "DROPDOWN" as AttributeInputType,
      label: "Color",
      slug: "color",
      value: "color",
      entityType: AttributeEntityTypeEnum.PRODUCT,
    },
    size: {
      choices: [
        { label: "Small", value: "S", slug: "small" },
        { label: "Medium", value: "M", slug: "medium" },
        { label: "Large", value: "L", slug: "large" },
      ],
      inputType: "DROPDOWN" as AttributeInputType,
      label: "Size",
      slug: "size",
      value: "size",
    },
    brand: {
      choices: [
        { label: "Brand A", value: "brand-a-id", slug: "brand-a" },
        { label: "Brand B", value: "brand-b-id", slug: "brand-b" },
      ],
      inputType: "REFERENCE" as AttributeInputType,
      label: "Brand",
      slug: "brand",
      value: "brand",
      entityType: AttributeEntityTypeEnum.PRODUCT,
    },
    inStock: {
      choices: [
        { label: "Yes", value: "true", slug: "true" },
        { label: "No", value: "false", slug: "false" },
      ],
      inputType: "BOOLEAN" as AttributeInputType,
      label: "In Stock",
      slug: "inStock",
      value: "inStock",
    },
  };
  const mockIsAvailable: ItemOption[] = [
    { label: "Available", value: "true", slug: "true" },
    { label: "Not Available", value: "false", slug: "false" },
  ];
  const mockIsPublished: ItemOption[] = [
    { label: "Published", value: "true", slug: "true" },
    { label: "Not Published", value: "false", slug: "false" },
  ];
  const mockIsVisibleInListing: ItemOption[] = [
    { label: "Visible", value: "true", slug: "true" },
    { label: "Hidden", value: "false", slug: "false" },
  ];
  const mockHasCategory: ItemOption[] = [
    { label: "Has Category", value: "true", slug: "true" },
    { label: "No Category", value: "false", slug: "false" },
  ];
  const mockGiftCard: ItemOption[] = [
    { label: "Gift Card", value: "true", slug: "true" },
    { label: "Regular Product", value: "false", slug: "false" },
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
      const state = new InitialProductStateResponse(
        mockCategories,
        mockAttributes,
        mockChannels,
        mockCollections,
        mockProductTypes,
        mockIsAvailable,
        mockIsPublished,
        mockIsVisibleInListing,
        mockHasCategory,
        mockGiftCard,
      );

      // Assert
      expect(state.category).toEqual(mockCategories);
      expect(state.attribute).toEqual(mockAttributes);
      expect(state.channel).toEqual(mockChannels);
      expect(state.collection).toEqual(mockCollections);
      expect(state.productType).toEqual(mockProductTypes);
      expect(state.isAvailable).toEqual(mockIsAvailable);
      expect(state.isPublished).toEqual(mockIsPublished);
      expect(state.isVisibleInListing).toEqual(mockIsVisibleInListing);
      expect(state.hasCategory).toEqual(mockHasCategory);
      expect(state.giftCard).toEqual(mockGiftCard);
    });

    it("should create instance with default empty values when no parameters provided", () => {
      // Arrange & Act
      const state = new InitialProductStateResponse();

      // Assert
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

    it("should create instance with partial parameters", () => {
      // Arrange & Act
      const state = new InitialProductStateResponse(
        mockCategories,
        mockAttributes,
        mockChannels,
      );

      // Assert
      expect(state.category).toEqual(mockCategories);
      expect(state.attribute).toEqual(mockAttributes);
      expect(state.channel).toEqual(mockChannels);
      expect(state.collection).toEqual([]);
      expect(state.productType).toEqual([]);
    });
  });

  describe("attributeByName", () => {
    it("should return attribute by name when it exists", () => {
      // Arrange
      const state = new InitialProductStateResponse([], mockAttributes);

      // Act
      const colorAttribute = state.attributeByName("color");

      // Assert
      expect(colorAttribute).toEqual(mockAttributes.color);
      expect(colorAttribute.slug).toBe("color");
      expect(colorAttribute.choices).toHaveLength(3);
    });

    it("should return undefined when attribute does not exist", () => {
      // Arrange
      const state = new InitialProductStateResponse([], mockAttributes);

      // Act
      const nonExistentAttribute = state.attributeByName("nonexistent");

      // Assert
      expect(nonExistentAttribute).toBeUndefined();
    });

    it("should return all attributes with correct structure", () => {
      // Arrange
      const state = new InitialProductStateResponse([], mockAttributes);

      // Act
      const colorAttr = state.attributeByName("color");
      const sizeAttr = state.attributeByName("size");
      const brandAttr = state.attributeByName("brand");

      // Assert
      expect(colorAttr).toBeDefined();
      expect(sizeAttr).toBeDefined();
      expect(brandAttr).toBeDefined();
      expect(brandAttr.inputType).toBe("REFERENCE");
    });
  });

  describe("empty", () => {
    it("should create empty instance with all fields as empty arrays or objects", () => {
      // Arrange & Act
      const emptyState = InitialProductStateResponse.empty();

      // Assert
      expect(emptyState).toBeInstanceOf(InitialProductStateResponse);
      expect(emptyState.category).toEqual([]);
      expect(emptyState.attribute).toEqual({});
      expect(emptyState.channel).toEqual([]);
      expect(emptyState.collection).toEqual([]);
      expect(emptyState.productType).toEqual([]);
      expect(emptyState.isAvailable).toEqual([]);
      expect(emptyState.isPublished).toEqual([]);
      expect(emptyState.isVisibleInListing).toEqual([]);
      expect(emptyState.hasCategory).toEqual([]);
      expect(emptyState.giftCard).toEqual([]);
    });

    it("should create new instance each time empty is called", () => {
      // Arrange & Act
      const empty1 = InitialProductStateResponse.empty();
      const empty2 = InitialProductStateResponse.empty();

      // Assert
      expect(empty1).not.toBe(empty2);
      expect(empty1).toEqual(empty2);
    });
  });

  describe("filterByUrlToken - Attribute with dynamic values (non-reference)", () => {
    let state: InitialProductStateResponse;

    beforeEach(() => {
      state = new InitialProductStateResponse([], mockAttributes);
    });

    it("should filter attribute choices by single value for non-reference attributes", () => {
      // Arrange
      const token = createMockUrlToken("color", "red", TokenType.ATTRIBUTE_DROPDOWN);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Red", value: "red", slug: "red" }]);
    });

    it("should filter attribute choices by multiple values for non-reference attributes", () => {
      // Arrange
      const token = createMockUrlToken("color", ["red", "blue"], TokenType.ATTRIBUTE_DROPDOWN);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "Red", value: "red", slug: "red" },
        { label: "Blue", value: "blue", slug: "blue" },
      ]);
    });

    it("should return empty array when no matching values found for non-reference attributes", () => {
      // Arrange
      const token = createMockUrlToken("color", "yellow", TokenType.ATTRIBUTE_DROPDOWN);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe("filterByUrlToken - Attribute with dynamic values (reference)", () => {
    let state: InitialProductStateResponse;

    beforeEach(() => {
      state = new InitialProductStateResponse([], mockAttributes);
    });

    it("should filter reference attribute choices by single slug", () => {
      // Arrange
      const token = createMockUrlToken("brand", "brand-a", TokenType.ATTRIBUTE_REFERENCE);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Brand A", value: "brand-a-id", slug: "brand-a" }]);
    });

    it("should filter reference attribute choices by multiple slugs", () => {
      // Arrange
      const token = createMockUrlToken("brand", ["brand-a", "brand-b"], TokenType.ATTRIBUTE_REFERENCE);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "Brand A", value: "brand-a-id", slug: "brand-a" },
        { label: "Brand B", value: "brand-b-id", slug: "brand-b" },
      ]);
    });

    it("should filter out choices without slug for reference attributes", () => {
      // Arrange
      const attributesWithNullSlug = {
        brand: {
          ...mockAttributes.brand,
          choices: [
            { label: "Brand A", value: "brand-a-id", slug: "brand-a" },
            { label: "Brand C", value: "brand-c-id", slug: "" },
            { label: "Brand D", value: "brand-d-id", slug: undefined as any },
          ],
        },
      };
      const state2 = new InitialProductStateResponse([], attributesWithNullSlug);
      const token = createMockUrlToken("brand", ["brand-a", ""], TokenType.ATTRIBUTE_REFERENCE);

      // Act
      const result = state2.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Brand A", value: "brand-a-id", slug: "brand-a" }]);
    });
  });

  describe("filterByUrlToken - Date and Numeric fields", () => {
    let state: InitialProductStateResponse;

    beforeEach(() => {
      state = new InitialProductStateResponse();
    });

    it("should return token value directly for date field 'created'", () => {
      // Arrange
      const token = createMockUrlToken("created", "2024-01-01", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toBe("2024-01-01");
    });

    it("should return token value directly for date field 'updatedAt'", () => {
      // Arrange
      const token = createMockUrlToken("updatedAt", "2024-12-31", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toBe("2024-12-31");
    });

    it("should return token value directly for date field 'startDate'", () => {
      // Arrange
      const token = createMockUrlToken("startDate", "2024-06-01", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toBe("2024-06-01");
    });

    it("should return token value directly for date field 'endDate'", () => {
      // Arrange
      const token = createMockUrlToken("endDate", "2024-12-31", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toBe("2024-12-31");
    });

    it("should return token value directly for numeric field 'numberOfOrders'", () => {
      // Arrange
      const token = createMockUrlToken("numberOfOrders", "42", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toBe("42");
    });

    it("should return token value directly for numeric field 'timesUsed'", () => {
      // Arrange
      const token = createMockUrlToken("timesUsed", "100", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toBe("100");
    });
  });

  describe("filterByUrlToken - Boolean attributes", () => {
    let state: InitialProductStateResponse;

    beforeEach(() => {
      state = new InitialProductStateResponse([], mockAttributes);
      jest.clearAllMocks();
    });

    it("should return boolean option for true value when attribute is BOOLEAN", () => {
      // Arrange
      const token = createMockUrlToken("inStock", "true", TokenType.ATTRIBUTE_BOOLEAN);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(createBooleanOption).toHaveBeenCalledWith(true, AttributeInputTypeEnum.BOOLEAN);
      expect(result).toEqual({
        label: "True",
        value: "true",
        type: AttributeInputTypeEnum.BOOLEAN,
      });
    });

    it("should return boolean option for false value when attribute is BOOLEAN", () => {
      // Arrange
      const token = createMockUrlToken("inStock", "false", TokenType.ATTRIBUTE_BOOLEAN);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(createBooleanOption).toHaveBeenCalledWith(false, AttributeInputTypeEnum.BOOLEAN);
      expect(result).toEqual({
        label: "False",
        value: "false",
        type: AttributeInputTypeEnum.BOOLEAN,
      });
    });

    it("should return token value directly for non-boolean attributes", () => {
      // Arrange
      const token = createMockUrlToken("color", "red", TokenType.ATTRIBUTE_NUMERIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(createBooleanOption).not.toHaveBeenCalled();
      expect(result).toBe("red");
    });
  });

  describe("filterByUrlToken - Loadable tokens", () => {
    let state: InitialProductStateResponse;

    beforeEach(() => {
      state = new InitialProductStateResponse(
        mockCategories,
        mockAttributes,
        mockChannels,
        mockCollections,
        mockProductTypes,
        mockIsAvailable,
        mockIsPublished,
        mockIsVisibleInListing,
        mockHasCategory,
        mockGiftCard,
      );
    });

    it("should filter categories by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("category", ["electronics", "books"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([
        { label: "Electronics", value: "1", slug: "electronics" },
        { label: "Books", value: "2", slug: "books" },
      ]);
    });

    it("should filter collections by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("collection", ["summer-sale"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Summer Sale", value: "col-1", slug: "summer-sale" }]);
    });

    it("should filter productType by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("productType", ["digital"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Digital", value: "pt-2", slug: "digital" }]);
    });

    it("should filter channel by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("channel", ["us-channel", "eu-channel"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual(mockChannels);
    });

    it("should filter isAvailable by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("isAvailable", ["true"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Available", value: "true", slug: "true" }]);
    });

    it("should filter isPublished by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("isPublished", ["false"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Not Published", value: "false", slug: "false" }]);
    });

    it("should filter isVisibleInListing by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("isVisibleInListing", ["true"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Visible", value: "true", slug: "true" }]);
    });

    it("should filter hasCategory by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("hasCategory", ["true"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Has Category", value: "true", slug: "true" }]);
    });

    it("should filter giftCard by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("giftCard", ["false"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Regular Product", value: "false", slug: "false" }]);
    });

    it("should filter out items without slug in loadable tokens", () => {
      // Arrange
      const categoriesWithNullSlug: ItemOption[] = [
        { label: "Electronics", value: "1", slug: "electronics" },
        { label: "No Slug", value: "4", slug: "" },
        { label: "Undefined Slug", value: "5", slug: undefined as any },
      ];
      const state2 = new InitialProductStateResponse(categoriesWithNullSlug);
      const token = createMockUrlToken("category", ["electronics", ""], TokenType.STATIC);

      // Act
      const result = state2.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Electronics", value: "1", slug: "electronics" }]);
    });

    it("should return token value as array for unknown loadable field name", () => {
      // Arrange
      const token = createMockUrlToken("unknownField", ["some-value"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      // Unknown field with STATIC type that is not in STATIC_TO_LOAD
      // falls through to the final return statement: [token.value]
      expect(result).toEqual([["some-value"]]);
    });
  });

  describe("filterByUrlToken - Edge cases", () => {
    let state: InitialProductStateResponse;

    beforeEach(() => {
      state = new InitialProductStateResponse(mockCategories, mockAttributes);
    });

    it("should handle empty value array for attributes", () => {
      // Arrange
      const token = createMockUrlToken("color", [], TokenType.ATTRIBUTE_DROPDOWN);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should handle token with value as empty string", () => {
      // Arrange
      const token = createMockUrlToken("color", "", TokenType.ATTRIBUTE_DROPDOWN);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should handle undefined attribute gracefully", () => {
      // Arrange
      const token = createMockUrlToken("nonExistentAttr", "test", TokenType.ATTRIBUTE_DROPDOWN);

      // Act & Assert
      expect(() => state.filterByUrlToken(token)).toThrow();
    });

    it("should return token value as array for non-loadable, non-attribute, non-date/numeric fields", () => {
      // Arrange
      const token = createMockUrlToken("customField", "custom-value", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual(["custom-value"]);
    });
  });

  describe("getEntryByName - private method behavior via filterByUrlToken", () => {
    let state: InitialProductStateResponse;

    beforeEach(() => {
      state = new InitialProductStateResponse(
        mockCategories,
        mockAttributes,
        mockChannels,
        mockCollections,
        mockProductTypes,
        mockIsAvailable,
        mockIsPublished,
        mockIsVisibleInListing,
        mockHasCategory,
        mockGiftCard,
      );
    });

    it("should retrieve correct entries for all supported field names", () => {
      // Arrange
      const fieldNames = [
        "category",
        "collection",
        "productType",
        "channel",
        "isAvailable",
        "isPublished",
        "isVisibleInListing",
        "hasCategory",
        "giftCard",
      ];

      // Act & Assert
      fieldNames.forEach(fieldName => {
        const token = createMockUrlToken(fieldName, [], TokenType.STATIC);
        const result = state.filterByUrlToken(token);

        expect(result).toEqual([]);
      });
    });

    it("should return value as array for default case in getEntryByName", () => {
      // Arrange
      const token = createMockUrlToken("invalidFieldName", ["test"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      // Unknown field returns [token.value] which is [["test"]]
      expect(result).toEqual([["test"]]);
    });
  });

  describe("Integration tests", () => {
    it("should handle complex filtering scenario with multiple filters", () => {
      // Arrange
      const state = new InitialProductStateResponse(
        mockCategories,
        mockAttributes,
        mockChannels,
        mockCollections,
        mockProductTypes,
        mockIsAvailable,
        mockIsPublished,
        mockIsVisibleInListing,
        mockHasCategory,
        mockGiftCard,
      );
      const categoryToken = createMockUrlToken("category", ["electronics"], TokenType.STATIC);
      const colorToken = createMockUrlToken("color", ["red", "blue"], TokenType.ATTRIBUTE_DROPDOWN);
      const dateToken = createMockUrlToken("created", "2024-01-01", TokenType.STATIC);

      // Act
      const categoryResult = state.filterByUrlToken(categoryToken);
      const colorResult = state.filterByUrlToken(colorToken);
      const dateResult = state.filterByUrlToken(dateToken);

      // Assert
      expect(categoryResult).toEqual([{ label: "Electronics", value: "1", slug: "electronics" }]);
      expect(colorResult).toHaveLength(2);
      expect(dateResult).toBe("2024-01-01");
    });

    it("should maintain state immutability after filtering", () => {
      // Arrange
      const state = new InitialProductStateResponse(mockCategories, mockAttributes);
      const originalCategories = [...mockCategories];
      const originalAttributes = { ...mockAttributes };
      const token = createMockUrlToken("category", ["electronics"], TokenType.STATIC);

      // Act
      state.filterByUrlToken(token);

      // Assert
      expect(state.category).toEqual(originalCategories);
      expect(state.attribute).toEqual(originalAttributes);
    });

    it("should work with empty state", () => {
      // Arrange
      const emptyState = InitialProductStateResponse.empty();
      const token = createMockUrlToken("category", ["electronics"], TokenType.STATIC);

      // Act
      const result = emptyState.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should handle attribute lookup after construction", () => {
      // Arrange
      const state = new InitialProductStateResponse([], mockAttributes);

      // Act
      const color = state.attributeByName("color");
      const size = state.attributeByName("size");
      const brand = state.attributeByName("brand");
      const inStock = state.attributeByName("inStock");

      // Assert
      expect(color?.inputType).toBe("DROPDOWN");
      expect(size?.inputType).toBe("DROPDOWN");
      expect(brand?.inputType).toBe("REFERENCE");
      expect(inStock?.inputType).toBe("BOOLEAN");
    });
  });

  describe("Type checking and interface implementation", () => {
    it("should implement InitialProductState interface correctly", () => {
      // Arrange
      const state: InitialProductState = new InitialProductStateResponse(
        mockCategories,
        mockAttributes,
        mockChannels,
        mockCollections,
        mockProductTypes,
        mockIsAvailable,
        mockIsPublished,
        mockIsVisibleInListing,
        mockHasCategory,
        mockGiftCard,
      );

      // Assert
      expect(state.category).toBeDefined();
      expect(state.attribute).toBeDefined();
      expect(state.channel).toBeDefined();
      expect(state.collection).toBeDefined();
      expect(state.productType).toBeDefined();
      expect(state.isAvailable).toBeDefined();
      expect(state.isPublished).toBeDefined();
      expect(state.isVisibleInListing).toBeDefined();
      expect(state.hasCategory).toBeDefined();
      expect(state.giftCard).toBeDefined();
    });

    it("should have all properties as arrays or objects", () => {
      // Arrange & Act
      const state = new InitialProductStateResponse();

      // Assert
      expect(Array.isArray(state.category)).toBe(true);
      expect(typeof state.attribute).toBe("object");
      expect(Array.isArray(state.channel)).toBe(true);
      expect(Array.isArray(state.collection)).toBe(true);
      expect(Array.isArray(state.productType)).toBe(true);
      expect(Array.isArray(state.isAvailable)).toBe(true);
      expect(Array.isArray(state.isPublished)).toBe(true);
      expect(Array.isArray(state.isVisibleInListing)).toBe(true);
      expect(Array.isArray(state.hasCategory)).toBe(true);
      expect(Array.isArray(state.giftCard)).toBe(true);
    });
  });
});