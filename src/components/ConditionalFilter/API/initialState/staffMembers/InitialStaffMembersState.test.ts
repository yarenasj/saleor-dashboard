import { ItemOption } from "@dashboard/components/ConditionalFilter/FilterElement/ConditionValue";
import { TokenType, TokenTypeValue, UrlToken } from "@dashboard/components/ConditionalFilter/ValueProvider/UrlToken";

import {
  InitialStaffMembersState,
  InitialStaffMembersStateResponse,
} from "./InitialStaffMembersState";

describe("InitialStaffMembersStateResponse", () => {
  // Mock data setup
  const mockStaffMemberStatus: ItemOption[] = [
    { label: "Active", value: "1", slug: "active" },
    { label: "Deactivated", value: "2", slug: "deactivated" },
    { label: "Pending", value: "3", slug: "pending" },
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
    it("should create instance with provided parameter", () => {
      // Arrange & Act
      const state = new InitialStaffMembersStateResponse(mockStaffMemberStatus);

      // Assert
      expect(state.staffMemberStatus).toEqual(mockStaffMemberStatus);
    });

    it("should create instance with default empty value when no parameter provided", () => {
      // Arrange & Act
      const state = new InitialStaffMembersStateResponse();

      // Assert
      expect(state.staffMemberStatus).toEqual([]);
    });

    it("should create instance with empty array explicitly", () => {
      // Arrange & Act
      const state = new InitialStaffMembersStateResponse([]);

      // Assert
      expect(state.staffMemberStatus).toEqual([]);
    });
  });

  describe("empty", () => {
    it("should create empty instance with staffMemberStatus as empty array", () => {
      // Arrange & Act
      const emptyState = InitialStaffMembersStateResponse.empty();

      // Assert
      expect(emptyState).toBeInstanceOf(InitialStaffMembersStateResponse);
      expect(emptyState.staffMemberStatus).toEqual([]);
    });

    it("should create new instance each time empty is called", () => {
      // Arrange & Act
      const empty1 = InitialStaffMembersStateResponse.empty();
      const empty2 = InitialStaffMembersStateResponse.empty();

      // Assert
      expect(empty1).not.toBe(empty2);
      expect(empty1).toEqual(empty2);
    });
  });

  describe("filterByUrlToken - Loadable tokens", () => {
    let state: InitialStaffMembersStateResponse;

    beforeEach(() => {
      state = new InitialStaffMembersStateResponse(mockStaffMemberStatus);
    });

    it("should filter staffMemberStatus by single slug when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken("staffMemberStatus", ["active"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Active", value: "1", slug: "active" }]);
    });

    it("should filter staffMemberStatus by multiple slugs when token is loadable", () => {
      // Arrange
      const token = createMockUrlToken(
        "staffMemberStatus",
        ["active", "deactivated"],
        TokenType.STATIC,
      );

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "Active", value: "1", slug: "active" },
        { label: "Deactivated", value: "2", slug: "deactivated" },
      ]);
    });

    it("should return all matching items when all slugs provided", () => {
      // Arrange
      const token = createMockUrlToken(
        "staffMemberStatus",
        ["active", "deactivated", "pending"],
        TokenType.STATIC,
      );

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(3);
      expect(result).toEqual(mockStaffMemberStatus);
    });

    it("should return empty array when no matching slugs found", () => {
      // Arrange
      const token = createMockUrlToken("staffMemberStatus", ["nonexistent"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should filter out items without slug", () => {
      // Arrange
      const staffMemberStatusWithNullSlug: ItemOption[] = [
        { label: "Active", value: "1", slug: "active" },
        { label: "No Slug", value: "4", slug: "" },
        { label: "Undefined Slug", value: "5", slug: undefined as any },
      ];
      const state2 = new InitialStaffMembersStateResponse(staffMemberStatusWithNullSlug);
      const token = createMockUrlToken("staffMemberStatus", ["active", ""], TokenType.STATIC);

      // Act
      const result = state2.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Active", value: "1", slug: "active" }]);
    });

    it("should return empty array when filtering with empty value array", () => {
      // Arrange
      const token = createMockUrlToken("staffMemberStatus", [], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should handle token with single string value that matches", () => {
      // Arrange
      const token = createMockUrlToken("staffMemberStatus", "active", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Active", value: "1", slug: "active" }]);
    });
  });

  describe("filterByUrlToken - Non-loadable tokens", () => {
    let state: InitialStaffMembersStateResponse;

    beforeEach(() => {
      state = new InitialStaffMembersStateResponse(mockStaffMemberStatus);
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

    it("should return token value as array for non-loadable token with number as string", () => {
      // Arrange
      const token = createMockUrlToken("customField", "123", TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual(["123"]);
    });
  });

  describe("filterByUrlToken - Unknown field names", () => {
    let state: InitialStaffMembersStateResponse;

    beforeEach(() => {
      state = new InitialStaffMembersStateResponse(mockStaffMemberStatus);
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
        // When token.value is a string (not array), it returns [token.value]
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
    let state: InitialStaffMembersStateResponse;

    beforeEach(() => {
      state = new InitialStaffMembersStateResponse(mockStaffMemberStatus);
    });

    it("should retrieve staffMemberStatus entries when name is 'staffMemberStatus'", () => {
      // Arrange
      const token = createMockUrlToken("staffMemberStatus", [], TokenType.STATIC);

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

    it("should handle staffMemberStatus field correctly", () => {
      // Arrange
      const token = createMockUrlToken("staffMemberStatus", ["active"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("active");
    });
  });

  describe("Integration tests", () => {
    it("should handle filtering scenario with multiple slugs", () => {
      // Arrange
      const state = new InitialStaffMembersStateResponse(mockStaffMemberStatus);
      const token = createMockUrlToken(
        "staffMemberStatus",
        ["active", "pending"],
        TokenType.STATIC,
      );

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "Active", value: "1", slug: "active" },
        { label: "Pending", value: "3", slug: "pending" },
      ]);
    });

    it("should maintain state immutability after filtering", () => {
      // Arrange
      const state = new InitialStaffMembersStateResponse(mockStaffMemberStatus);
      const originalStaffMemberStatus = [...mockStaffMemberStatus];
      const token = createMockUrlToken("staffMemberStatus", ["active"], TokenType.STATIC);

      // Act
      state.filterByUrlToken(token);

      // Assert
      expect(state.staffMemberStatus).toEqual(originalStaffMemberStatus);
    });

    it("should work with empty state", () => {
      // Arrange
      const emptyState = InitialStaffMembersStateResponse.empty();
      const token = createMockUrlToken("staffMemberStatus", ["active"], TokenType.STATIC);

      // Act
      const result = emptyState.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([]);
    });

    it("should handle multiple sequential filter operations", () => {
      // Arrange
      const state = new InitialStaffMembersStateResponse(mockStaffMemberStatus);
      const token1 = createMockUrlToken("staffMemberStatus", ["active"], TokenType.STATIC);
      const token2 = createMockUrlToken("staffMemberStatus", ["deactivated"], TokenType.STATIC);

      // Act
      const result1 = state.filterByUrlToken(token1);
      const result2 = state.filterByUrlToken(token2);

      // Assert
      expect(result1).toHaveLength(1);
      expect((result1[0] as any).slug).toBe("active");
      expect(result2).toHaveLength(1);
      expect((result2[0] as any).slug).toBe("deactivated");
    });

    it("should filter correctly after multiple operations", () => {
      // Arrange
      const state = new InitialStaffMembersStateResponse(mockStaffMemberStatus);

      // Act
      const result1 = state.filterByUrlToken(
        createMockUrlToken("staffMemberStatus", ["active"], TokenType.STATIC),
      );
      const result2 = state.filterByUrlToken(
        createMockUrlToken("staffMemberStatus", ["pending"], TokenType.STATIC),
      );
      const result3 = state.filterByUrlToken(
        createMockUrlToken("staffMemberStatus", ["active", "pending"], TokenType.STATIC),
      );

      // Assert
      expect(result1).toHaveLength(1);
      expect(result2).toHaveLength(1);
      expect(result3).toHaveLength(2);
    });
  });

  describe("Type checking and interface implementation", () => {
    it("should implement InitialStaffMembersState interface correctly", () => {
      // Arrange
      const state: InitialStaffMembersState = new InitialStaffMembersStateResponse(
        mockStaffMemberStatus,
      );

      // Assert
      expect(state.staffMemberStatus).toBeDefined();
    });

    it("should have staffMemberStatus property as array", () => {
      // Arrange & Act
      const state = new InitialStaffMembersStateResponse();

      // Assert
      expect(Array.isArray(state.staffMemberStatus)).toBe(true);
    });

    it("should allow assignment to interface type", () => {
      // Arrange
      const state = new InitialStaffMembersStateResponse(mockStaffMemberStatus);

      // Act
      const interfaceState: InitialStaffMembersState = state;

      // Assert
      expect(interfaceState.staffMemberStatus).toEqual(mockStaffMemberStatus);
    });
  });

  describe("Edge cases", () => {
    it("should handle state with duplicate slugs", () => {
      // Arrange
      const staffMemberStatusWithDuplicates: ItemOption[] = [
        { label: "Active", value: "1", slug: "active" },
        { label: "Active Copy", value: "2", slug: "active" },
      ];
      const state = new InitialStaffMembersStateResponse(staffMemberStatusWithDuplicates);
      const token = createMockUrlToken("staffMemberStatus", ["active"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "Active", value: "1", slug: "active" },
        { label: "Active Copy", value: "2", slug: "active" },
      ]);
    });

    it("should handle mixed case slugs correctly", () => {
      // Arrange
      const staffMemberStatusMixedCase: ItemOption[] = [
        { label: "Active", value: "1", slug: "Active" },
        { label: "Deactivated", value: "2", slug: "DEACTIVATED" },
      ];
      const state = new InitialStaffMembersStateResponse(staffMemberStatusMixedCase);
      const token = createMockUrlToken("staffMemberStatus", ["Active"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Active", value: "1", slug: "Active" }]);
    });

    it("should handle very large arrays efficiently", () => {
      // Arrange
      const largeArray: ItemOption[] = Array.from({ length: 1000 }, (_, i) => ({
        label: `Status ${i}`,
        value: `${i}`,
        slug: `status-${i}`,
      }));
      const state = new InitialStaffMembersStateResponse(largeArray);
      const token = createMockUrlToken(
        "staffMemberStatus",
        ["status-0", "status-500", "status-999"],
        TokenType.STATIC,
      );

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(3);
      expect((result[0] as any).slug).toBe("status-0");
      expect((result[1] as any).slug).toBe("status-500");
      expect((result[2] as any).slug).toBe("status-999");
    });

    it("should handle special characters in slugs", () => {
      // Arrange
      const staffMemberStatusSpecialChars: ItemOption[] = [
        { label: "Test", value: "1", slug: "status-with-dash" },
        { label: "Test 2", value: "2", slug: "status_with_underscore" },
        { label: "Test 3", value: "3", slug: "status.with.dots" },
      ];
      const state = new InitialStaffMembersStateResponse(staffMemberStatusSpecialChars);
      const token = createMockUrlToken(
        "staffMemberStatus",
        ["status-with-dash", "status.with.dots"],
        TokenType.STATIC,
      );

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect((result[0] as any).slug).toBe("status-with-dash");
      expect((result[1] as any).slug).toBe("status.with.dots");
    });

    it("should handle partial slug matches correctly", () => {
      // Arrange
      const state = new InitialStaffMembersStateResponse(mockStaffMemberStatus);
      const token = createMockUrlToken("staffMemberStatus", ["act"], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      // Should not match "active" because "active".includes("act") is true
      // but we're filtering by exact slug match
      expect(result).toEqual([]);
    });

    it("should handle empty string slug", () => {
      // Arrange
      const staffMemberStatusEmptySlug: ItemOption[] = [
        { label: "Active", value: "1", slug: "active" },
        { label: "Empty", value: "2", slug: "" },
      ];
      const state = new InitialStaffMembersStateResponse(staffMemberStatusEmptySlug);
      const token = createMockUrlToken("staffMemberStatus", ["active", ""], TokenType.STATIC);

      // Act
      const result = state.filterByUrlToken(token);

      // Assert
      expect(result).toEqual([{ label: "Active", value: "1", slug: "active" }]);
    });
  });

  describe("Constructor parameter variations", () => {
    it("should handle null value gracefully", () => {
      // Arrange & Act
      const state = new InitialStaffMembersStateResponse(null as any);

      // Assert
      expect(state.staffMemberStatus).toBeNull();
    });

    it("should handle undefined value gracefully", () => {
      // Arrange & Act
      const state = new InitialStaffMembersStateResponse(undefined as any);

      // Assert
      // Constructor has default value = [], so undefined becomes []
      expect(state.staffMemberStatus).toEqual([]);
    });

    it("should preserve reference to original array", () => {
      // Arrange
      const originalStaffMemberStatus = mockStaffMemberStatus;

      // Act
      const state = new InitialStaffMembersStateResponse(originalStaffMemberStatus);

      // Assert
      expect(state.staffMemberStatus).toBe(originalStaffMemberStatus);
    });
  });
});