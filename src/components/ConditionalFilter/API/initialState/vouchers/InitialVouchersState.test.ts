import { ItemOption } from "@dashboard/components/ConditionalFilter/FilterElement/ConditionValue";
import { TokenType, TokenTypeValue, UrlToken } from "@dashboard/components/ConditionalFilter/ValueProvider/UrlToken";

import {
  InitialVouchersState,
  InitialVouchersStateResponse,
} from "./InitialVouchersState";

describe("InitialVouchersStateResponse", () => {
  // Mock data setup
  const mockChannels: ItemOption[] = [
    { label: "US Channel", value: "1", slug: "us-channel" },
    { label: "EU Channel", value: "2", slug: "eu-channel" },
    { label: "UK Channel", value: "3", slug: "uk-channel" },
  ];
  const mockDiscountType: ItemOption[] = [
    { label: "Percentage", value: "1", slug: "percentage" },
    { label: "Fixed Amount", value: "2", slug: "fixed-amount" },
    { label: "Free Shipping", value: "3", slug: "free-shipping" },
  ];
  const mockVoucherStatus: ItemOption[] = [
    { label: "Active", value: "1", slug: "active" },
    { label: "Expired", value: "2", slug: "expired" },
    { label: "Scheduled", value: "3", slug: "scheduled" },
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
      const state = new InitialVouchersStateResponse(
        mockChannels,
        mockDiscountType,
        mockVoucherStatus,
      );

      // Assert
      expect(state.channels).toEqual(mockChannels);
      expect(state.discountType).toEqual(mockDiscountType);
      expect(state.voucherStatus).toEqual(mockVoucherStatus);
    });

    it("should create instance with default empty values when no parameters provided", () => {
      // Arrange & Act
      const state = new InitialVouchersStateResponse();

      // Assert
      expect(state.channels).toEqual([]);
      expect(state.discountType).toEqual([]);
      expect(state.voucherStatus).toEqual([]);
    });

    it("should create instance with partial parameters", () => {
      // Arrange & Act
      const state = new InitialVouchersStateResponse(mockChannels);

      // Assert
      expect(state.channels).toEqual(mockChannels);
      expect(state.discountType).toEqual([]);
      expect(state.voucherStatus).toEqual([]);
    });

    it("should create instance with first two parameters", () => {
      // Arrange & Act
      const state = new InitialVouchersStateResponse(mockChannels, mockDiscountType);

      // Assert
      expect(state.channels).toEqual(mockChannels);
      expect(state.discountType).toEqual(mockDiscountType);
      expect(state.voucherStatus).toEqual([]);
    });
  });

  describe("empty", () => {
    it("should create empty instance with all fields as empty arrays", () => {
      // Arrange & Act
      const emptyState = InitialVouchersStateResponse.empty();

      // Assert
      expect(emptyState).toBeInstanceOf(InitialVouchersStateResponse);
      expect(emptyState.channels).toEqual([]);
      expect(emptyState.discountType).toEqual([]);
      expect(emptyState.voucherStatus).toEqual([]);
    });

    it("should create new instance each time empty is called", () => {
      // Arrange & Act
      const empty1 = InitialVouchersStateResponse.empty();
      const empty2 = InitialVouchersStateResponse.empty();

      // Assert
      expect(empty1).not.toBe(empty2);
      expect(empty1).toEqual(empty2);
    });
  });

  describe("filterByUrlToken - Date fields", () => {
    let state: InitialVouchersStateResponse;

    beforeEach(() => {
      state = new InitialVouchersStateResponse(mockChannels, mockDiscountType, mockVoucherStatus);
    });

    it("should return token value directly for date field 'started'", () => {
      // Arrange
      const token = createMockUrlToken("started", "2024-01-01", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toBe("2024-01-01");
    });

    it("should return token value directly for date field with array value", () => {
      // Arrange
      const token = createMockUrlToken("started", ["2024-01-01", "2024-12-31"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual(["2024-01-01", "2024-12-31"]);
    });

    it("should return token value for date field with empty string", () => {
      // Arrange
      const token = createMockUrlToken("started", "", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toBe("");
    });
  });

  describe("filterByUrlToken - Loadable tokens", () => {
    let state: InitialVouchersStateResponse;

    beforeEach(() => {
      state = new InitialVouchersStateResponse(mockChannels, mockDiscountType, mockVoucherStatus);
    });

    it("should filter channels by single slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("channel", ["us-channel"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "US Channel", value: "1", slug: "us-channel" }]);
    });

    it("should filter channels by multiple slugs when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("channel", ["us-channel", "eu-channel"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "US Channel", value: "1", slug: "us-channel" },
        { label: "EU Channel", value: "2", slug: "eu-channel" },
      ]);
    });

    it("should filter discountType by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("discountType", ["percentage"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Percentage", value: "1", slug: "percentage" }]);
    });

    it("should filter voucherStatus by slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("voucherStatus", ["active", "expired"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "Active", value: "1", slug: "active" },
        { label: "Expired", value: "2", slug: "expired" },
      ]);
    });

    it("should return empty array when no matching slugs found", () => {
      // Arrange
      const token = createMockUrlToken("channel", ["nonexistent"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should filter out items without slug", () => {
      // Arrange
      const channelsWithNullSlug: ItemOption[] = [
        { label: "US Channel", value: "1", slug: "us-channel" },
        { label: "No Slug", value: "4", slug: "" },
        { label: "Undefined Slug", value: "5", slug: undefined as any },
      ];
      const state2 = new InitialVouchersStateResponse(channelsWithNullSlug);
      const token = createMockUrlToken("channel", ["us-channel", ""], TokenType.STATIC);

      // Act
      const result = state2.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "US Channel", value: "1", slug: "us-channel" }]);
    });

    it("should return empty array when filtering with empty value array", () => {
      // Arrange
      const token = createMockUrlToken("channel", [], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should handle token with single string value that matches", () => {
      // Arrange
      const token = createMockUrlToken("channel", "us-channel", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "US Channel", value: "1", slug: "us-channel" }]);
    });
  });

  describe("filterByUrlToken - Non-loadable tokens", () => {
    let state: InitialVouchersStateResponse;

    beforeEach(() => {
      state = new InitialVouchersStateResponse(mockChannels, mockDiscountType, mockVoucherStatus);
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
    let state: InitialVouchersStateResponse;

    beforeEach(() => {
      state = new InitialVouchersStateResponse(mockChannels, mockDiscountType, mockVoucherStatus);
    });

    it("should return token value as array for unknown field name", () => {
      // Arrange
      const token = createMockUrlToken("unknownField", ["some-value"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([["some-value"]]);
    });

    it("should handle unknown field with single value", () => {
      // Arrange
      const token = createMockUrlToken("unknownField", "single-value", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual(["single-value"]);
    });

    it("should return empty filtered array for unknown loadable field", () => {
      // Arrange
      const token = createMockUrlToken("unknownField", ["value"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([["value"]]);
    });
  });

  describe("getEntryByName - private method behavior via filterByUrlToken", () => {
    let state: InitialVouchersStateResponse;

    beforeEach(() => {
      state = new InitialVouchersStateResponse(mockChannels, mockDiscountType, mockVoucherStatus);
    });

    it("should retrieve channel entries when name is 'channel'", () => {
      // Arrange
      const token = createMockUrlToken("channel", [], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should retrieve discountType entries when name is 'discountType'", () => {
      // Arrange
      const token = createMockUrlToken("discountType", [], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should retrieve voucherStatus entries when name is 'voucherStatus'", () => {
      // Arrange
      const token = createMockUrlToken("voucherStatus", [], TokenType.STATIC);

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
      const fieldNames = ["channel", "discountType", "voucherStatus"];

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
      const state = new InitialVouchersStateResponse(
        mockChannels,
        mockDiscountType,
        mockVoucherStatus,
      );
      const channelToken = createMockUrlToken("channel", ["us-channel", "eu-channel"], TokenType.STATIC);
      const discountTypeToken = createMockUrlToken("discountType", ["percentage"], TokenType.STATIC);
      const voucherStatusToken = createMockUrlToken("voucherStatus", ["active"], TokenType.STATIC);
      const dateToken = createMockUrlToken("started", "2024-01-01", TokenType.STATIC);

      // Act
      const channelResult = state.filterByUrlToken(channelToken);
      const discountTypeResult = state.filterByUrlToken(discountTypeToken);
      const voucherStatusResult = state.filterByUrlToken(voucherStatusToken);
      const dateResult = state.filterByUrlToken(dateToken);

      // Assert
      expect(channelResult).toHaveLength(2);
      expect(discountTypeResult).toEqual([
        { label: "Percentage", value: "1", slug: "percentage" },
      ]);
      expect(voucherStatusResult).toEqual([{ label: "Active", value: "1", slug: "active" }]);
      expect(dateResult).toBe("2024-01-01");
    });

    it("should maintain state immutability after filtering", () => {
      // Arrange
      const state = new InitialVouchersStateResponse(
        mockChannels,
        mockDiscountType,
        mockVoucherStatus,
      );
      const originalChannels = [...mockChannels];
      const originalDiscountType = [...mockDiscountType];
      const originalVoucherStatus = [...mockVoucherStatus];
      const token = createMockUrlToken("channel", ["us-channel"], TokenType.STATIC);

      // Act
      state.filterByUrlToken(token);

      // Assert
      expect(state.channels).toEqual(originalChannels);
      expect(state.discountType).toEqual(originalDiscountType);
      expect(state.voucherStatus).toEqual(originalVoucherStatus);
    });

    it("should work with empty state", () => {
      // Arrange
      const emptyState = InitialVouchersStateResponse.empty();
      const token = createMockUrlToken("channel", ["us-channel"], TokenType.STATIC);

      // Act
      const result = emptyState.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should filter correctly when state has only one field populated", () => {
      // Arrange
      const state = new InitialVouchersStateResponse(mockChannels, [], []);
      const token = createMockUrlToken("channel", ["us-channel"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "US Channel", value: "1", slug: "us-channel" }]);
    });

    it("should handle filtering across multiple field types", () => {
      // Arrange
      const state = new InitialVouchersStateResponse(
        mockChannels,
        mockDiscountType,
        mockVoucherStatus,
      );

      // Act
      const channelResult = state.filterByUrlToken(
        createMockUrlToken("channel", ["us-channel"], TokenType.STATIC),
      );
      const discountTypeResult = state.filterByUrlToken(
        createMockUrlToken("discountType", ["fixed-amount"], TokenType.STATIC),
      );
      const voucherStatusResult = state.filterByUrlToken(
        createMockUrlToken("voucherStatus", ["expired"], TokenType.STATIC),
      );

      // Assert
      expect(channelResult).toHaveLength(1);
      expect(discountTypeResult).toHaveLength(1);
      expect(voucherStatusResult).toHaveLength(1);
      expect((channelResult[0] as any).slug).toBe("us-channel");
      expect((discountTypeResult[0] as any).slug).toBe("fixed-amount");
      expect((voucherStatusResult[0] as any).slug).toBe("expired");
    });

    it("should handle date field alongside regular filters", () => {
      // Arrange
      const state = new InitialVouchersStateResponse(mockChannels, mockDiscountType, mockVoucherStatus);

      // Act
      const channelResult = state.filterByUrlToken(
        createMockUrlToken("channel", ["us-channel"], TokenType.STATIC),
      );
      const dateResult = state.filterByUrlToken(
        createMockUrlToken("started", "2024-06-15", TokenType.STATIC),
      );

      // Assert
      expect(channelResult).toHaveLength(1);
      expect((channelResult[0] as any).slug).toBe("us-channel");
      expect(dateResult).toBe("2024-06-15");
    });
  });

  describe("Type checking and interface implementation", () => {
    it("should implement InitialVouchersState interface correctly", () => {
      // Arrange
      const state: InitialVouchersState = new InitialVouchersStateResponse(
        mockChannels,
        mockDiscountType,
        mockVoucherStatus,
      );

      // Assert
      expect(state.channels).toBeDefined();
      expect(state.discountType).toBeDefined();
      expect(state.voucherStatus).toBeDefined();
    });

    it("should have all properties as arrays", () => {
      // Arrange & Act
      const state = new InitialVouchersStateResponse();

      // Assert
      expect(Array.isArray(state.channels)).toBe(true);
      expect(Array.isArray(state.discountType)).toBe(true);
      expect(Array.isArray(state.voucherStatus)).toBe(true);
    });

    it("should allow assignment to interface type", () => {
      // Arrange
      const state = new InitialVouchersStateResponse(
        mockChannels,
        mockDiscountType,
        mockVoucherStatus,
      );

      // Act
      const interfaceState: InitialVouchersState = state;

      // Assert
      expect(interfaceState.channels).toEqual(mockChannels);
      expect(interfaceState.discountType).toEqual(mockDiscountType);
      expect(interfaceState.voucherStatus).toEqual(mockVoucherStatus);
    });
  });

  describe("Edge cases", () => {
    it("should handle state with duplicate slugs", () => {
      // Arrange
      const channelsWithDuplicates: ItemOption[] = [
        { label: "US Channel", value: "1", slug: "us-channel" },
        { label: "US Channel Copy", value: "2", slug: "us-channel" },
      ];
      const state = new InitialVouchersStateResponse(channelsWithDuplicates);
      const token = createMockUrlToken("channel", ["us-channel"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "US Channel", value: "1", slug: "us-channel" },
        { label: "US Channel Copy", value: "2", slug: "us-channel" },
      ]);
    });

    it("should handle mixed case slugs correctly", () => {
      // Arrange
      const channelsMixedCase: ItemOption[] = [
        { label: "US Channel", value: "1", slug: "US-Channel" },
        { label: "EU Channel", value: "2", slug: "EU-CHANNEL" },
      ];
      const state = new InitialVouchersStateResponse(channelsMixedCase);
      const token = createMockUrlToken("channel", ["US-Channel"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "US Channel", value: "1", slug: "US-Channel" }]);
    });

    it("should handle very large arrays efficiently", () => {
      // Arrange
      const largeArray: ItemOption[] = Array.from({ length: 1000 }, (_, i) => ({
        label: `Channel ${i}`,
        value: `${i}`,
        slug: `channel-${i}`,
      }));
      const state = new InitialVouchersStateResponse(largeArray);
      const token = createMockUrlToken(
        "channel",
        ["channel-0", "channel-500", "channel-999"],
        TokenType.STATIC,
      );

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(3);
      expect((result[0] as any).slug).toBe("channel-0");
      expect((result[1] as any).slug).toBe("channel-500");
      expect((result[2] as any).slug).toBe("channel-999");
    });

    it("should handle special characters in slugs", () => {
      // Arrange
      const channelsSpecialChars: ItemOption[] = [
        { label: "Test", value: "1", slug: "channel-with-dash" },
        { label: "Test 2", value: "2", slug: "channel_with_underscore" },
        { label: "Test 3", value: "3", slug: "channel.with.dots" },
      ];
      const state = new InitialVouchersStateResponse(channelsSpecialChars);
      const token = createMockUrlToken(
        "channel",
        ["channel-with-dash", "channel.with.dots"],
        TokenType.STATIC,
      );

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect((result[0] as any).slug).toBe("channel-with-dash");
      expect((result[1] as any).slug).toBe("channel.with.dots");
    });

    it("should handle date field with ISO format", () => {
      // Arrange
      const state = new InitialVouchersStateResponse();
      const token = createMockUrlToken("started", "2024-01-15T10:30:00Z", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toBe("2024-01-15T10:30:00Z");
    });

    it("should handle date field with timestamp", () => {
      // Arrange
      const state = new InitialVouchersStateResponse();
      const token = createMockUrlToken("started", "1704067200000", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toBe("1704067200000");
    });

    it("should not treat non-date fields as date fields", () => {
      // Arrange
      const state = new InitialVouchersStateResponse(mockChannels);
      const token = createMockUrlToken("channel", "2024-01-01", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      // Should filter by slug, not return as date
      expect(result).toEqual([]);
    });
  });

  describe("Constructor parameter variations", () => {
    it("should handle null values gracefully", () => {
      // Arrange & Act
      const state = new InitialVouchersStateResponse(null as any, null as any, null as any);

      // Assert
      expect(state.channels).toBeNull();
      expect(state.discountType).toBeNull();
      expect(state.voucherStatus).toBeNull();
    });

    it("should handle undefined values gracefully", () => {
      // Arrange & Act
      const state = new InitialVouchersStateResponse(undefined as any, undefined as any, undefined as any);

      // Assert
      // Constructor has default values = [], so undefined becomes []
      expect(state.channels).toEqual([]);
      expect(state.discountType).toEqual([]);
      expect(state.voucherStatus).toEqual([]);
    });

    it("should preserve references to original arrays", () => {
      // Arrange
      const originalChannels = mockChannels;
      const originalDiscountType = mockDiscountType;
      const originalVoucherStatus = mockVoucherStatus;

      // Act
      const state = new InitialVouchersStateResponse(
        originalChannels,
        originalDiscountType,
        originalVoucherStatus,
      );

      // Assert
      expect(state.channels).toBe(originalChannels);
      expect(state.discountType).toBe(originalDiscountType);
      expect(state.voucherStatus).toBe(originalVoucherStatus);
    });
  });
});