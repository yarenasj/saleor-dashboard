import { InitialCollectionStateResponse } from "./InitialCollectionState";

describe("InitialCollectionStateResponse", () => {
  describe("empty", () => {
    it("should create empty state", () => {
      const state = InitialCollectionStateResponse.empty();

      expect(state.channel).toEqual([]);
      expect(state.published).toEqual([]);
      expect(state.metadata).toEqual([]);
    });
  });

  describe("filterByUrlToken", () => {
    it("should return token value when not loadable", () => {
      const state = new InitialCollectionStateResponse();
      const token = { name: "channel", value: "test-value", isLoadable: () => false } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual(["test-value"]);
    });

    it("should filter channel by slug with array value", () => {
      const state = new InitialCollectionStateResponse(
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

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("channel-1");
    });

    it("should filter channel by slug with string value", () => {
      const state = new InitialCollectionStateResponse(
        [
          { label: "Channel 1", value: "1", slug: "channel-1" },
          { label: "Channel 2", value: "2", slug: "channel-2" },
        ],
        [],
        [],
      );
      const token = {
        name: "channel",
        value: "channel-2",
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("channel-2");
    });

    it("should filter published by slug", () => {
      const state = new InitialCollectionStateResponse(
        [],
        [
          { label: "Published", value: "true", slug: "published" },
          { label: "Hidden", value: "false", slug: "hidden" },
        ],
        [],
      );
      const token = {
        name: "published",
        value: ["published"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token) as any;

      expect(result).toHaveLength(1);
      expect(result[0].slug).toBe("published");
    });

    it("should filter metadata by slug", () => {
      const state = new InitialCollectionStateResponse(
        [],
        [],
        [
          { label: "Meta 1", value: "1", slug: "meta-1" },
          { label: "Meta 2", value: "2", slug: "meta-2" },
        ],
      );
      const token = {
        name: "metadata",
        value: ["meta-1", "meta-2"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toHaveLength(2);
    });

    it("should return empty array for unknown field", () => {
      const state = new InitialCollectionStateResponse();
      const token = {
        name: "unknown",
        value: ["test"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should handle empty value array", () => {
      const state = new InitialCollectionStateResponse(
        [{ label: "Channel 1", value: "1", slug: "channel-1" }],
        [],
        [],
      );
      const token = {
        name: "channel",
        value: [],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });

    it("should handle items without matching slug", () => {
      const state = new InitialCollectionStateResponse(
        [{ label: "Channel 1", value: "1", slug: "channel-1" }],
        [],
        [],
      );
      const token = {
        name: "channel",
        value: ["non-existent"],
        isLoadable: () => true,
      } as any;

      const result = state.filterByUrlToken(token);

      expect(result).toEqual([]);
    });
  });
});
