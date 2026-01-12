import { InitialOrderStateResponse } from "./InitialOrderState";

describe("InitialOrderStateResponse", () => {
  describe("empty", () => {
    it("should create empty state", () => {
      const state = InitialOrderStateResponse.empty();

      expect(state.paymentStatus).toEqual([]);
      expect(state.status).toEqual([]);
      expect(state.authorizeStatus).toEqual([]);
      expect(state.chargeStatus).toEqual([]);
      expect(state.channels).toEqual([]);
      expect(state.isClickAndCollect).toEqual([]);
      expect(state.isPreorder).toEqual([]);
      expect(state.giftCardBought).toEqual([]);
      expect(state.giftCardUsed).toEqual([]);
      expect(state.created).toEqual([]);
      expect(state.updatedAt).toEqual([]);
      expect(state.ids).toEqual([]);
    });
  });

  describe("filterByUrlToken", () => {
    it("should return date value for created field", () => {
      const state = new InitialOrderStateResponse();
      const token = { name: "created", value: "2024-01-01", isLoadable: () => true } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toBe("2024-01-01");
    });

    it("should return date value for updatedAt field", () => {
      const state = new InitialOrderStateResponse();
      const token = { name: "updatedAt", value: "2024-01-01", isLoadable: () => true } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toBe("2024-01-01");
    });

    it("should return token value when not loadable", () => {
      const state = new InitialOrderStateResponse();
      const token = { name: "status", value: "test-value", isLoadable: () => false } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual(["test-value"]);
    });

    it("should filter paymentStatus by slug", () => {
      const state = new InitialOrderStateResponse(
        [
          { label: "Paid", value: "paid", slug: "paid" },
          { label: "Unpaid", value: "unpaid", slug: "unpaid" },
        ],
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
      );
      const token = {
        name: "paymentStatus",
        value: ["paid"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("paid");
    });

    it("should filter status by slug", () => {
      const state = new InitialOrderStateResponse(
        [],
        [
          { label: "Fulfilled", value: "fulfilled", slug: "fulfilled" },
          { label: "Unfulfilled", value: "unfulfilled", slug: "unfulfilled" },
        ],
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
      );
      const token = {
        name: "status",
        value: ["fulfilled"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("fulfilled");
    });

    it("should filter channels by slug", () => {
      const state = new InitialOrderStateResponse(
        [],
        [],
        [],
        [],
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
        name: "channels",
        value: ["channel-1"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("channel-1");
    });

    it("should filter isClickAndCollect", () => {
      const state = new InitialOrderStateResponse(
        [],
        [],
        [],
        [],
        [],
        [{ label: "Yes", value: "true", slug: "true" }],
        [],
        [],
        [],
        [],
        [],
        [],
      );
      const token = {
        name: "isClickAndCollect",
        value: ["true"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
    });

    it("should filter ids by slug", () => {
      const state = new InitialOrderStateResponse(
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
        [
          { label: "Order 1", value: "1", slug: "order-1" },
          { label: "Order 2", value: "2", slug: "order-2" },
        ],
      );
      const token = {
        name: "ids",
        value: ["order-1"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("order-1");
    });

    it("should return empty array for unknown field", () => {
      const state = new InitialOrderStateResponse();
      const token = {
        name: "unknown",
        value: ["test"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should handle items without slug", () => {
      const state = new InitialOrderStateResponse(
        [
          { label: "Status 1", value: "1", slug: null as any },
          { label: "Status 2", value: "2", slug: "status-2" },
        ],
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
      );
      const token = {
        name: "paymentStatus",
        value: ["status-1", "status-2"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("status-2");
    });
  });
});
