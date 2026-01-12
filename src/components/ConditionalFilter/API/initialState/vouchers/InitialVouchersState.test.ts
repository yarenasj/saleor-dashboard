import { InitialVouchersStateResponse } from "./InitialVouchersState";

describe("InitialVouchersStateResponse", () => {
  describe("empty", () => {
    it("should create empty state", () => {
      const state = InitialVouchersStateResponse.empty();

      expect(state.channels).toEqual([]);
      expect(state.discountType).toEqual([]);
      expect(state.voucherStatus).toEqual([]);
    });
  });

  describe("filterByUrlToken", () => {
    it("should return date value for started field", () => {
      const state = new InitialVouchersStateResponse();
      const token = { name: "started", value: "2024-01-01", isLoadable: () => true } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toBe("2024-01-01");
    });

    it("should return token value when not loadable", () => {
      const state = new InitialVouchersStateResponse();
      const token = { name: "channel", value: "test-value", isLoadable: () => false } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual(["test-value"]);
    });

    it("should filter channels by slug", () => {
      const state = new InitialVouchersStateResponse(
        [
          { label: "Channel 1", value: "1", slug: "channel-1" },
          { label: "Channel 2", value: "2", slug: "channel-2" },
        ],
        [],
        [],
      );
      const token = {
        name: "channel",
        value: ["channel-1"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("channel-1");
    });

    it("should filter discountType by slug", () => {
      const state = new InitialVouchersStateResponse(
        [],
        [
          { label: "Percentage", value: "percentage", slug: "percentage" },
          { label: "Fixed", value: "fixed", slug: "fixed" },
        ],
        [],
      );
      const token = {
        name: "discountType",
        value: ["percentage"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("percentage");
    });

    it("should filter voucherStatus by slug", () => {
      const state = new InitialVouchersStateResponse(
        [],
        [],
        [
          { label: "Active", value: "active", slug: "active" },
          { label: "Expired", value: "expired", slug: "expired" },
        ],
      );
      const token = {
        name: "voucherStatus",
        value: ["active"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("active");
    });

    it("should return empty array for unknown field", () => {
      const state = new InitialVouchersStateResponse();
      const token = {
        name: "unknown",
        value: ["test"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should handle empty arrays", () => {
      const state = new InitialVouchersStateResponse([], [], []);
      const token = {
        name: "channel",
        value: ["channel-1"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should handle items without slug", () => {
      const state = new InitialVouchersStateResponse(
        [
          { label: "Channel 1", value: "1", slug: null as any },
          { label: "Channel 2", value: "2", slug: "channel-2" },
        ],
        [],
        [],
      );
      const token = {
        name: "channel",
        value: ["channel-1", "channel-2"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
      expect((result[0] as any).slug).toBe("channel-2");
    });

    it("should filter multiple channels", () => {
      const state = new InitialVouchersStateResponse(
        [
          { label: "Channel 1", value: "1", slug: "channel-1" },
          { label: "Channel 2", value: "2", slug: "channel-2" },
          { label: "Channel 3", value: "3", slug: "channel-3" },
        ],
        [],
        [],
      );
      const token = {
        name: "channel",
        value: ["channel-1", "channel-3"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(2);
    });

    it("should handle date field with array value", () => {
      const state = new InitialVouchersStateResponse();
      const token = {
        name: "started",
        value: ["2024-01-01", "2024-12-31"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual(["2024-01-01", "2024-12-31"]);
    });
  });
});
