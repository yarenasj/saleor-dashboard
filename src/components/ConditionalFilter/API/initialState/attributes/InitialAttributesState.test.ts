import { UrlToken } from "../../../ValueProvider/UrlToken";
import { InitialAttributesStateResponse } from "./InitialAttributesState";

describe("InitialAttributesStateResponse", () => {
  describe("empty", () => {
    it("should create empty state", () => {
      const state = InitialAttributesStateResponse.empty();

      expect(state.channels).toEqual([]);
      expect(state.attributeTypes).toEqual([]);
      expect(state.filterableInStorefront).toEqual([]);
      expect(state.isVariantOnly).toEqual([]);
      expect(state.valueRequired).toEqual([]);
      expect(state.visibleInStorefront).toEqual([]);
    });
  });

  describe("filterByUrlToken", () => {
    it("should return token value when not loadable", () => {
      const state = new InitialAttributesStateResponse();
      const token = { name: "channel", value: "test-value", isLoadable: () => false } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual(["test-value"]);
    });

    it("should filter channels by slug", () => {
      const state = new InitialAttributesStateResponse(
        [
          { label: "Channel 1", value: "1", slug: "channel-1" },
          { label: "Channel 2", value: "2", slug: "channel-2" },
        ],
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
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("channel-1");
    });

    it("should filter attributeTypes by slug", () => {
      const state = new InitialAttributesStateResponse(
        [],
        [
          { label: "Type 1", value: "1", slug: "type-1" },
          { label: "Type 2", value: "2", slug: "type-2" },
        ],
        [],
        [],
        [],
        [],
      );
      const token = {
        name: "attributeType",
        value: ["type-2"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("type-2");
    });

    it("should return empty array for unknown field", () => {
      const state = new InitialAttributesStateResponse();
      const token = {
        name: "unknown",
        value: ["test"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should filter filterableInStorefront", () => {
      const state = new InitialAttributesStateResponse(
        [],
        [],
        [{ label: "Yes", value: "true", slug: "true" }],
        [],
        [],
        [],
      );
      const token = {
        name: "filterableInStorefront",
        value: ["true"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
    });

    it("should filter isVariantOnly", () => {
      const state = new InitialAttributesStateResponse(
        [],
        [],
        [],
        [{ label: "Yes", value: "true", slug: "true" }],
        [],
        [],
      );
      const token = {
        name: "isVariantOnly",
        value: ["true"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
    });

    it("should filter valueRequired", () => {
      const state = new InitialAttributesStateResponse(
        [],
        [],
        [],
        [],
        [{ label: "Yes", value: "true", slug: "true" }],
        [],
      );
      const token = {
        name: "valueRequired",
        value: ["true"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
    });

    it("should filter visibleInStorefront", () => {
      const state = new InitialAttributesStateResponse(
        [],
        [],
        [],
        [],
        [],
        [{ label: "Yes", value: "true", slug: "true" }],
      );
      const token = {
        name: "visibleInStorefront",
        value: ["true"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(1);
    });

    it("should handle items without slug", () => {
      const state = new InitialAttributesStateResponse(
        [
          { label: "Channel 1", value: "1", slug: null as any },
          { label: "Channel 2", value: "2", slug: "channel-2" },
        ],
        [],
        [],
        [],
        [],
        [],
      );
      const token = {
        name: "channel",
        value: ["channel-1", "channel-2"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("channel-2");
    });
  });
});
