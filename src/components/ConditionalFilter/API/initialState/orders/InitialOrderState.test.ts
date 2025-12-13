import {
  InitialOrderState,
  InitialOrderStateResponse,
} from "./InitialOrderState";

// Mock UrlToken
jest.mock("@dashboard/components/ConditionalFilter/ValueProvider/UrlToken");

describe("InitialOrderStateResponse", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("constructor", () => {
    it("should create instance with all empty arrays by default", () => {
      // Arrange & Act
      const instance = new InitialOrderStateResponse();

      // Assert
      expect(instance.paymentStatus).toEqual([]);
      expect(instance.status).toEqual([]);
      expect(instance.authorizeStatus).toEqual([]);
      expect(instance.chargeStatus).toEqual([]);
      expect(instance.channels).toEqual([]);
      expect(instance.isClickAndCollect).toEqual([]);
      expect(instance.isPreorder).toEqual([]);
      expect(instance.giftCardBought).toEqual([]);
      expect(instance.giftCardUsed).toEqual([]);
      expect(instance.created).toEqual([]);
      expect(instance.updatedAt).toEqual([]);
      expect(instance.ids).toEqual([]);
    });

    it("should create instance with provided paymentStatus", () => {
      // Arrange
      const paymentStatus: any[] = [
        { label: "Paid", value: "paid", slug: "paid" },
      ];

      // Act
      const instance = new InitialOrderStateResponse(paymentStatus);

      // Assert
      expect(instance.paymentStatus).toEqual(paymentStatus);
      expect(instance.status).toEqual([]);
    });

    it("should create instance with all parameters provided", () => {
      // Arrange
      const paymentStatus: any[] = [{ label: "Paid", value: "p", slug: "paid" }];
      const status: any[] = [{ label: "Fulfilled", value: "f", slug: "fulfilled" }];
      const authorizeStatus: any[] = [{ label: "Auth", value: "a", slug: "auth" }];
      const chargeStatus: any[] = [{ label: "Charged", value: "c", slug: "charged" }];
      const channels: any[] = [{ label: "Channel", value: "ch", slug: "channel" }];
      const isClickAndCollect: any[] = [{ label: "Yes", value: "y", slug: "yes" }];
      const isPreorder: any[] = [{ label: "No", value: "n", slug: "no" }];
      const giftCardBought: any[] = [{ label: "Bought", value: "b", slug: "bought" }];
      const giftCardUsed: any[] = [{ label: "Used", value: "u", slug: "used" }];
      const created = "2024-01-01";
      const updatedAt = ["2024-01-01", "2024-12-31"];
      const ids: any[] = [{ label: "ID1", value: "id1", slug: "order-1" }];

      // Act
      const instance = new InitialOrderStateResponse(
        paymentStatus,
        status,
        authorizeStatus,
        chargeStatus,
        channels,
        isClickAndCollect,
        isPreorder,
        giftCardBought,
        giftCardUsed,
        created,
        updatedAt,
        ids,
      );

      // Assert
      expect(instance.paymentStatus).toEqual(paymentStatus);
      expect(instance.status).toEqual(status);
      expect(instance.authorizeStatus).toEqual(authorizeStatus);
      expect(instance.chargeStatus).toEqual(chargeStatus);
      expect(instance.channels).toEqual(channels);
      expect(instance.isClickAndCollect).toEqual(isClickAndCollect);
      expect(instance.isPreorder).toEqual(isPreorder);
      expect(instance.giftCardBought).toEqual(giftCardBought);
      expect(instance.giftCardUsed).toEqual(giftCardUsed);
      expect(instance.created).toEqual(created);
      expect(instance.updatedAt).toEqual(updatedAt);
      expect(instance.ids).toEqual(ids);
    });

    it("should create instance with partial parameters", () => {
      // Arrange
      const paymentStatus: any[] = [{ label: "Paid", value: "paid", slug: "paid" }];
      const status: any[] = [{ label: "Fulfilled", value: "fulfilled", slug: "fulfilled" }];

      // Act
      const instance = new InitialOrderStateResponse(paymentStatus, status);

      // Assert
      expect(instance.paymentStatus).toEqual(paymentStatus);
      expect(instance.status).toEqual(status);
      expect(instance.authorizeStatus).toEqual([]);
      expect(instance.channels).toEqual([]);
    });
  });

  describe("empty static method", () => {
    it("should return instance with all empty arrays", () => {
      // Act
      const instance = InitialOrderStateResponse.empty();

      // Assert
      expect(instance).toBeInstanceOf(InitialOrderStateResponse);
      expect(instance.paymentStatus).toEqual([]);
      expect(instance.status).toEqual([]);
      expect(instance.authorizeStatus).toEqual([]);
      expect(instance.chargeStatus).toEqual([]);
      expect(instance.channels).toEqual([]);
      expect(instance.isClickAndCollect).toEqual([]);
      expect(instance.isPreorder).toEqual([]);
      expect(instance.giftCardBought).toEqual([]);
      expect(instance.giftCardUsed).toEqual([]);
      expect(instance.created).toEqual([]);
      expect(instance.updatedAt).toEqual([]);
      expect(instance.ids).toEqual([]);
    });

    it("should create new instance each time", () => {
      // Act
      const instance1 = InitialOrderStateResponse.empty();
      const instance2 = InitialOrderStateResponse.empty();

      // Assert
      expect(instance1).not.toBe(instance2);
      expect(instance1).toEqual(instance2);
    });
  });

  describe("filterByUrlToken - date fields", () => {
    it("should return token value directly for created field", () => {
      // Arrange
      const instance = InitialOrderStateResponse.empty();
      const mockToken = {
        name: "created",
        value: "2024-01-01",
        isLoadable: jest.fn(),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toBe("2024-01-01");
      expect(mockToken.isLoadable).not.toHaveBeenCalled();
    });

    it("should return token value directly for updatedAt field", () => {
      // Arrange
      const instance = InitialOrderStateResponse.empty();
      const mockToken = {
        name: "updatedAt",
        value: ["2024-01-01", "2024-12-31"],
        isLoadable: jest.fn(),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual(["2024-01-01", "2024-12-31"]);
      expect(mockToken.isLoadable).not.toHaveBeenCalled();
    });

    it("should return single date string for created", () => {
      // Arrange
      const instance = new InitialOrderStateResponse();
      const mockToken = {
        name: "created",
        value: "2024-06-15",
        isLoadable: jest.fn(),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toBe("2024-06-15");
    });

    it("should return date range array for updatedAt", () => {
      // Arrange
      const instance = new InitialOrderStateResponse();
      const mockToken = {
        name: "updatedAt",
        value: ["2024-01-01", "2024-06-30"],
        isLoadable: jest.fn(),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual(["2024-01-01", "2024-06-30"]);
    });

    it("should handle empty string for date field", () => {
      // Arrange
      const instance = InitialOrderStateResponse.empty();
      const mockToken = {
        name: "created",
        value: "",
        isLoadable: jest.fn(),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toBe("");
    });
  });

  describe("filterByUrlToken - non-loadable tokens", () => {
    it("should return token value as string array for non-date field", () => {
      // Arrange
      const instance = InitialOrderStateResponse.empty();
      const mockToken = {
        name: "status",
        value: "test-value",
        isLoadable: jest.fn(() => false),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual(["test-value"]);
      expect(mockToken.isLoadable).toHaveBeenCalled();
    });

    it("should handle empty string value for non-loadable token", () => {
      // Arrange
      const instance = InitialOrderStateResponse.empty();
      const mockToken = {
        name: "paymentStatus",
        value: "",
        isLoadable: jest.fn(() => false),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([""]);
    });

    it("should handle numeric string value", () => {
      // Arrange
      const instance = InitialOrderStateResponse.empty();
      const mockToken = {
        name: "ids",
        value: "12345",
        isLoadable: jest.fn(() => false),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual(["12345"]);
    });
  });

  describe("filterByUrlToken - loadable tokens", () => {
    it("should filter paymentStatus by slug", () => {
      // Arrange
      const paymentStatus: any[] = [
        { label: "Paid", value: "paid", slug: "paid" },
        { label: "Unpaid", value: "unpaid", slug: "unpaid" },
        { label: "Refunded", value: "refund", slug: "refunded" },
      ];
      const instance = new InitialOrderStateResponse(paymentStatus);
      const mockToken = {
        name: "paymentStatus",
        value: ["paid", "refunded"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([
        { label: "Paid", value: "paid", slug: "paid" },
        { label: "Refunded", value: "refund", slug: "refunded" },
      ]);
    });

    it("should filter status by slug", () => {
      // Arrange
      const status: any[] = [
        { label: "Fulfilled", value: "f", slug: "fulfilled" },
        { label: "Unfulfilled", value: "u", slug: "unfulfilled" },
      ];
      const instance = new InitialOrderStateResponse([], status);
      const mockToken = {
        name: "status",
        value: ["fulfilled"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Fulfilled", value: "f", slug: "fulfilled" }]);
    });

    it("should filter authorizeStatus by slug", () => {
      // Arrange
      const authorizeStatus: any[] = [
        { label: "Authorized", value: "auth", slug: "authorized" },
      ];
      const instance = new InitialOrderStateResponse([], [], authorizeStatus);
      const mockToken = {
        name: "authorizeStatus",
        value: ["authorized"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Authorized", value: "auth", slug: "authorized" }]);
    });

    it("should filter chargeStatus by slug", () => {
      // Arrange
      const chargeStatus: any[] = [
        { label: "Charged", value: "charged", slug: "charged" },
      ];
      const instance = new InitialOrderStateResponse([], [], [], chargeStatus);
      const mockToken = {
        name: "chargeStatus",
        value: ["charged"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Charged", value: "charged", slug: "charged" }]);
    });

    it("should filter channels by slug", () => {
      // Arrange
      const channels: any[] = [
        { label: "Channel 1", value: "ch1", slug: "channel-1" },
        { label: "Channel 2", value: "ch2", slug: "channel-2" },
      ];
      const instance = new InitialOrderStateResponse([], [], [], [], channels);
      const mockToken = {
        name: "channels",
        value: ["channel-1"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Channel 1", value: "ch1", slug: "channel-1" }]);
    });

    it("should filter isClickAndCollect by slug", () => {
      // Arrange
      const isClickAndCollect: any[] = [
        { label: "Yes", value: "yes", slug: "yes" },
      ];
      const instance = new InitialOrderStateResponse([], [], [], [], [], isClickAndCollect);
      const mockToken = {
        name: "isClickAndCollect",
        value: ["yes"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Yes", value: "yes", slug: "yes" }]);
    });

    it("should filter isPreorder by slug", () => {
      // Arrange
      const isPreorder: any[] = [
        { label: "No", value: "no", slug: "no" },
      ];
      const instance = new InitialOrderStateResponse([], [], [], [], [], [], isPreorder);
      const mockToken = {
        name: "isPreorder",
        value: ["no"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "No", value: "no", slug: "no" }]);
    });

    it("should filter giftCardBought by slug", () => {
      // Arrange
      const giftCardBought: any[] = [
        { label: "Bought", value: "bought", slug: "bought" },
      ];
      const instance = new InitialOrderStateResponse(
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        giftCardBought,
      );
      const mockToken = {
        name: "giftCardBought",
        value: ["bought"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Bought", value: "bought", slug: "bought" }]);
    });

    it("should filter giftCardUsed by slug", () => {
      // Arrange
      const giftCardUsed: any[] = [
        { label: "Used", value: "used", slug: "used" },
      ];
      const instance = new InitialOrderStateResponse(
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        giftCardUsed,
      );
      const mockToken = {
        name: "giftCardUsed",
        value: ["used"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Used", value: "used", slug: "used" }]);
    });

    it("should filter ids by slug", () => {
      // Arrange
      const ids: any[] = [
        { label: "Order 1", value: "o1", slug: "order-1" },
        { label: "Order 2", value: "o2", slug: "order-2" },
      ];
      const instance = new InitialOrderStateResponse(
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        ids,
      );
      const mockToken = {
        name: "ids",
        value: ["order-1"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Order 1", value: "o1", slug: "order-1" }]);
    });

    it("should return empty array when no items match", () => {
      // Arrange
      const status: any[] = [
        { label: "Fulfilled", value: "f", slug: "fulfilled" },
      ];
      const instance = new InitialOrderStateResponse([], status);
      const mockToken = {
        name: "status",
        value: ["non-existent"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([]);
    });

    it("should handle items with null slug", () => {
      // Arrange
      const status: any[] = [
        { label: "Status 1", value: "s1", slug: "status-1" },
        { label: "Status 2", value: "s2", slug: null },
      ];
      const instance = new InitialOrderStateResponse([], status);
      const mockToken = {
        name: "status",
        value: ["status-1"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Status 1", value: "s1", slug: "status-1" }]);
    });

    it("should handle items with undefined slug", () => {
      // Arrange
      const status: any[] = [
        { label: "Status 1", value: "s1", slug: "status-1" },
        { label: "Status 2", value: "s2", slug: undefined },
      ];
      const instance = new InitialOrderStateResponse([], status);
      const mockToken = {
        name: "status",
        value: ["status-1"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Status 1", value: "s1", slug: "status-1" }]);
    });

    it("should handle items with empty slug string", () => {
      // Arrange
      const status: any[] = [
        { label: "Status 1", value: "s1", slug: "" },
        { label: "Status 2", value: "s2", slug: "status-2" },
      ];
      const instance = new InitialOrderStateResponse([], status);
      const mockToken = {
        name: "status",
        value: ["status-2"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Status 2", value: "s2", slug: "status-2" }]);
    });
  });

  describe("getEntryByName private method", () => {
    it("should return correct entry for all known field names", () => {
      // Arrange
      const paymentStatus: any[] = [{ label: "P", value: "p", slug: "p" }];
      const status: any[] = [{ label: "S", value: "s", slug: "s" }];
      const authorizeStatus: any[] = [{ label: "A", value: "a", slug: "a" }];
      const chargeStatus: any[] = [{ label: "C", value: "c", slug: "c" }];
      const channels: any[] = [{ label: "Ch", value: "ch", slug: "ch" }];
      const isClickAndCollect: any[] = [{ label: "CC", value: "cc", slug: "cc" }];
      const isPreorder: any[] = [{ label: "Pre", value: "pre", slug: "pre" }];
      const giftCardBought: any[] = [{ label: "GB", value: "gb", slug: "gb" }];
      const giftCardUsed: any[] = [{ label: "GU", value: "gu", slug: "gu" }];
      const ids: any[] = [{ label: "ID", value: "id", slug: "id" }];

      const instance = new InitialOrderStateResponse(
        paymentStatus,
        status,
        authorizeStatus,
        chargeStatus,
        channels,
        isClickAndCollect,
        isPreorder,
        giftCardBought,
        giftCardUsed,
        [],
        [],
        ids,
      );

      // Test through filterByUrlToken since getEntryByName is private
      const tokens = [
        { name: "paymentStatus", value: ["p"], isLoadable: jest.fn(() => true) },
        { name: "status", value: ["s"], isLoadable: jest.fn(() => true) },
        { name: "authorizeStatus", value: ["a"], isLoadable: jest.fn(() => true) },
        { name: "chargeStatus", value: ["c"], isLoadable: jest.fn(() => true) },
        { name: "channels", value: ["ch"], isLoadable: jest.fn(() => true) },
        { name: "isClickAndCollect", value: ["cc"], isLoadable: jest.fn(() => true) },
        { name: "isPreorder", value: ["pre"], isLoadable: jest.fn(() => true) },
        { name: "giftCardBought", value: ["gb"], isLoadable: jest.fn(() => true) },
        { name: "giftCardUsed", value: ["gu"], isLoadable: jest.fn(() => true) },
        { name: "ids", value: ["id"], isLoadable: jest.fn(() => true) },
      ];

      // Act & Assert
      expect(instance.filterByUrlToken(tokens[0] as any)).toEqual(paymentStatus);
      expect(instance.filterByUrlToken(tokens[1] as any)).toEqual(status);
      expect(instance.filterByUrlToken(tokens[2] as any)).toEqual(authorizeStatus);
      expect(instance.filterByUrlToken(tokens[3] as any)).toEqual(chargeStatus);
      expect(instance.filterByUrlToken(tokens[4] as any)).toEqual(channels);
      expect(instance.filterByUrlToken(tokens[5] as any)).toEqual(isClickAndCollect);
      expect(instance.filterByUrlToken(tokens[6] as any)).toEqual(isPreorder);
      expect(instance.filterByUrlToken(tokens[7] as any)).toEqual(giftCardBought);
      expect(instance.filterByUrlToken(tokens[8] as any)).toEqual(giftCardUsed);
      expect(instance.filterByUrlToken(tokens[9] as any)).toEqual(ids);
    });

    it("should return empty array for unknown field name", () => {
      // Arrange
      const instance = InitialOrderStateResponse.empty();
      const mockToken = {
        name: "unknownField",
        value: ["value"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe("edge cases", () => {
    it("should handle very large arrays", () => {
      // Arrange
      const channels: any[] = Array.from({ length: 100 }, (_, i) => ({
        label: `Channel ${i}`,
        value: `ch${i}`,
        slug: `channel-${i}`,
      }));
      const instance = new InitialOrderStateResponse([], [], [], [], channels);
      const mockToken = {
        name: "channels",
        value: ["channel-0", "channel-50", "channel-99"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken) as any[];

      // Assert
      expect(result).toHaveLength(3);
      expect(result[0].slug).toBe("channel-0");
      expect(result[1].slug).toBe("channel-50");
      expect(result[2].slug).toBe("channel-99");
    });

    it("should handle duplicate slugs in data", () => {
      // Arrange
      const status: any[] = [
        { label: "Status 1", value: "s1", slug: "duplicate" },
        { label: "Status 2", value: "s2", slug: "duplicate" },
      ];
      const instance = new InitialOrderStateResponse([], status);
      const mockToken = {
        name: "status",
        value: ["duplicate"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toHaveLength(2);
    });

    it("should handle duplicate values in token value array", () => {
      // Arrange
      const status: any[] = [
        { label: "Status 1", value: "s1", slug: "status-1" },
      ];
      const instance = new InitialOrderStateResponse([], status);
      const mockToken = {
        name: "status",
        value: ["status-1", "status-1", "status-1"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Status 1", value: "s1", slug: "status-1" }]);
    });

    it("should be case-sensitive when filtering", () => {
      // Arrange
      const status: any[] = [
        { label: "Status 1", value: "s1", slug: "Status-1" },
      ];
      const instance = new InitialOrderStateResponse([], status);
      const mockToken = {
        name: "status",
        value: ["status-1"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([]);
    });

    it("should handle special characters in slugs", () => {
      // Arrange
      const status: any[] = [
        { label: "Status", value: "s", slug: "status-special_char.test" },
      ];
      const instance = new InitialOrderStateResponse([], status);
      const mockToken = {
        name: "status",
        value: ["status-special_char.test"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual(status);
    });

    it("should handle empty token value array", () => {
      // Arrange
      const status: any[] = [
        { label: "Status 1", value: "s1", slug: "status-1" },
      ];
      const instance = new InitialOrderStateResponse([], status);
      const mockToken = {
        name: "status",
        value: [],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe("interface compliance", () => {
    it("should implement InitialOrderState interface", () => {
      // Arrange
      const instance = InitialOrderStateResponse.empty();

      // Assert
      expect(instance).toHaveProperty("paymentStatus");
      expect(instance).toHaveProperty("status");
      expect(instance).toHaveProperty("authorizeStatus");
      expect(instance).toHaveProperty("chargeStatus");
      expect(instance).toHaveProperty("channels");
      expect(instance).toHaveProperty("isClickAndCollect");
      expect(instance).toHaveProperty("isPreorder");
      expect(instance).toHaveProperty("giftCardBought");
      expect(instance).toHaveProperty("giftCardUsed");
      expect(instance).toHaveProperty("created");
      expect(instance).toHaveProperty("updatedAt");
      expect(instance).toHaveProperty("ids");
    });

    it("should have correct property types", () => {
      // Arrange
      const instance = InitialOrderStateResponse.empty();

      // Assert
      expect(Array.isArray(instance.paymentStatus)).toBe(true);
      expect(Array.isArray(instance.status)).toBe(true);
      expect(Array.isArray(instance.authorizeStatus)).toBe(true);
      expect(Array.isArray(instance.chargeStatus)).toBe(true);
      expect(Array.isArray(instance.channels)).toBe(true);
      expect(Array.isArray(instance.isClickAndCollect)).toBe(true);
      expect(Array.isArray(instance.isPreorder)).toBe(true);
      expect(Array.isArray(instance.giftCardBought)).toBe(true);
      expect(Array.isArray(instance.giftCardUsed)).toBe(true);
      expect(Array.isArray(instance.ids)).toBe(true);
    });

    it("should allow assignment to InitialOrderState type", () => {
      // Arrange
      const instance: InitialOrderState = new InitialOrderStateResponse();

      // Assert
      expect(instance.paymentStatus).toEqual([]);
      expect(instance.status).toEqual([]);
      expect(instance.created).toEqual([]);
    });
  });

  describe("integration scenarios", () => {
    it("should handle order filtering by payment and fulfillment status", () => {
      // Arrange
      const paymentStatus: any[] = [
        { label: "Paid", value: "paid", slug: "paid" },
        { label: "Unpaid", value: "unpaid", slug: "unpaid" },
      ];
      const status: any[] = [
        { label: "Fulfilled", value: "fulfilled", slug: "fulfilled" },
        { label: "Unfulfilled", value: "unfulfilled", slug: "unfulfilled" },
      ];
      const instance = new InitialOrderStateResponse(paymentStatus, status);

      const paymentToken = {
        name: "paymentStatus",
        value: ["paid"],
        isLoadable: jest.fn(() => true),
      } as any;
      const statusToken = {
        name: "status",
        value: ["fulfilled"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const paymentResult = instance.filterByUrlToken(paymentToken);
      const statusResult = instance.filterByUrlToken(statusToken);

      // Assert
      expect(paymentResult).toHaveLength(1);
      expect(statusResult).toHaveLength(1);
    });

    it("should handle date range filtering", () => {
      // Arrange
      const instance = new InitialOrderStateResponse();
      const createdToken = {
        name: "created",
        value: ["2024-01-01", "2024-12-31"],
        isLoadable: jest.fn(),
      } as any;
      const updatedToken = {
        name: "updatedAt",
        value: "2024-06-15",
        isLoadable: jest.fn(),
      } as any;

      // Act
      const createdResult = instance.filterByUrlToken(createdToken);
      const updatedResult = instance.filterByUrlToken(updatedToken);

      // Assert
      expect(createdResult).toEqual(["2024-01-01", "2024-12-31"]);
      expect(updatedResult).toBe("2024-06-15");
    });

    it("should handle gift card related filters", () => {
      // Arrange
      const giftCardBought: any[] = [
        { label: "Yes", value: "yes", slug: "yes" },
        { label: "No", value: "no", slug: "no" },
      ];
      const giftCardUsed: any[] = [
        { label: "Yes", value: "yes", slug: "yes" },
        { label: "No", value: "no", slug: "no" },
      ];
      const instance = new InitialOrderStateResponse(
        [],
        [],
        [],
        [],
        [],
        [],
        [],
        giftCardBought,
        giftCardUsed,
      );

      const boughtToken = {
        name: "giftCardBought",
        value: ["yes"],
        isLoadable: jest.fn(() => true),
      } as any;
      const usedToken = {
        name: "giftCardUsed",
        value: ["no"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const boughtResult = instance.filterByUrlToken(boughtToken);
      const usedResult = instance.filterByUrlToken(usedToken);

      // Assert
      expect(boughtResult).toEqual([{ label: "Yes", value: "yes", slug: "yes" }]);
      expect(usedResult).toEqual([{ label: "No", value: "no", slug: "no" }]);
    });

    it("should handle click and collect filtering", () => {
      // Arrange
      const isClickAndCollect: any[] = [
        { label: "Click & Collect", value: "cc", slug: "click-collect" },
        { label: "Standard", value: "std", slug: "standard" },
      ];
      const instance = new InitialOrderStateResponse([], [], [], [], [], isClickAndCollect);

      const clickCollectToken = {
        name: "isClickAndCollect",
        value: ["click-collect"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(clickCollectToken);

      // Assert
      expect(result).toEqual([{ label: "Click & Collect", value: "cc", slug: "click-collect" }]);
    });

    it("should handle preorder filtering", () => {
      // Arrange
      const isPreorder: any[] = [
        { label: "Preorder", value: "pre", slug: "preorder" },
        { label: "Regular", value: "reg", slug: "regular" },
      ];
      const instance = new InitialOrderStateResponse([], [], [], [], [], [], isPreorder);

      const preorderToken = {
        name: "isPreorder",
        value: ["preorder"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(preorderToken);

      // Assert
      expect(result).toEqual([{ label: "Preorder", value: "pre", slug: "preorder" }]);
    });

    it("should handle mixed date and regular filters", () => {
      // Arrange
      const status: any[] = [
        { label: "Fulfilled", value: "f", slug: "fulfilled" },
      ];
      const instance = new InitialOrderStateResponse([], status);

      const createdToken = {
        name: "created",
        value: "2024-01-01",
        isLoadable: jest.fn(),
      } as any;
      const statusToken = {
        name: "status",
        value: ["fulfilled"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const createdResult = instance.filterByUrlToken(createdToken);
      const statusResult = instance.filterByUrlToken(statusToken);

      // Assert
      expect(createdResult).toBe("2024-01-01");
      expect(statusResult).toEqual(status);
    });
  });

  describe("real-world scenarios", () => {
    it("should handle complete order dashboard filter state", () => {
      // Arrange
      const paymentStatus: any[] = [
        { label: "Paid", value: "paid", slug: "paid" },
      ];
      const status: any[] = [
        { label: "Fulfilled", value: "fulfilled", slug: "fulfilled" },
      ];
      const channels: any[] = [
        { label: "US Store", value: "us", slug: "us-store" },
      ];
      const instance = new InitialOrderStateResponse(
        paymentStatus,
        status,
        [],
        [],
        channels,
        [],
        [],
        [],
        [],
        "2024-01-01",
        ["2024-01-01", "2024-12-31"],
      );

      const paymentToken = {
        name: "paymentStatus",
        value: ["paid"],
        isLoadable: jest.fn(() => true),
      } as any;
      const statusToken = {
        name: "status",
        value: ["fulfilled"],
        isLoadable: jest.fn(() => true),
      } as any;
      const channelToken = {
        name: "channels",
        value: ["us-store"],
        isLoadable: jest.fn(() => true),
      } as any;
      const createdToken = {
        name: "created",
        value: "2024-01-01",
        isLoadable: jest.fn(),
      } as any;

      // Act
      const paymentResult = instance.filterByUrlToken(paymentToken);
      const statusResult = instance.filterByUrlToken(statusToken);
      const channelResult = instance.filterByUrlToken(channelToken);
      const createdResult = instance.filterByUrlToken(createdToken);

      // Assert
      expect(paymentResult).toHaveLength(1);
      expect(statusResult).toHaveLength(1);
      expect(channelResult).toHaveLength(1);
      expect(createdResult).toBe("2024-01-01");
    });
  });
});