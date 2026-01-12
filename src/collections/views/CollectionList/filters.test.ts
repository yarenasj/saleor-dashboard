import { CollectionPublished } from "@dashboard/graphql";
import { Option } from "@saleor/macaw-ui-next";

import {
  COLLECTION_FILTERS_KEY,
  getFilterOpts,
  getFilterQueryParam,
  getFilterVariables,
} from "./filters";

describe("collections/views/CollectionList/filters", () => {
  describe("COLLECTION_FILTERS_KEY", () => {
    it("should have correct value", () => {
      expect(COLLECTION_FILTERS_KEY).toBe("collectionFilters");
    });
  });

  describe("getFilterOpts", () => {
    it("should return filter options with channel", () => {
      const channels: Option[] = [
        { label: "Channel 1", value: "channel-1" },
        { label: "Channel 2", value: "channel-2" },
      ];
      const params = { channel: "channel-1" };

      const result = getFilterOpts(params, channels);

      expect(result.channel.active).toBe(true);
      expect(result.channel.value).toBe("channel-1");
      expect(result.channel.choices).toEqual(channels);
    });

    it("should return inactive channel filter when no channel param", () => {
      const channels: Option[] = [];
      const params = {};

      const result = getFilterOpts(params, channels);

      expect(result.channel.active).toBe(false);
    });

    it("should return status filter options", () => {
      const channels: Option[] = [];
      const params = { status: CollectionPublished.PUBLISHED };

      const result = getFilterOpts(params, channels);

      expect(result.status.active).toBe(true);
    });

    it("should handle empty params", () => {
      const channels: Option[] = [];
      const params = {};

      const result = getFilterOpts(params, channels);

      expect(result.channel.active).toBe(false);
      expect(result.status.active).toBe(false);
    });
  });

  describe("getFilterVariables", () => {
    it("should return filter variables with status", () => {
      const params = { status: CollectionPublished.PUBLISHED };

      const result = getFilterVariables(params);

      expect(result.published).toBe(CollectionPublished.PUBLISHED);
    });

    it("should return filter variables with search query", () => {
      const params = { query: "test search" };

      const result = getFilterVariables(params);

      expect(result.search).toBe("test search");
    });

    it("should return filter variables with both status and query", () => {
      const params = {
        status: CollectionPublished.HIDDEN,
        query: "collection name",
      };

      const result = getFilterVariables(params);

      expect(result.published).toBe(CollectionPublished.HIDDEN);
      expect(result.search).toBe("collection name");
    });

    it("should handle empty params", () => {
      const params = {};

      const result = getFilterVariables(params);

      expect(result.published).toBeUndefined();
      expect(result.search).toBeUndefined();
    });

    it("should handle undefined status", () => {
      const params = { query: "test" };

      const result = getFilterVariables(params);

      expect(result.published).toBeUndefined();
      expect(result.search).toBe("test");
    });
  });

  describe("getFilterQueryParam", () => {
    it("should return query param for status filter", () => {
      const filter = {
        name: "status" as const,
        value: [CollectionPublished.PUBLISHED],
      } as any;

      const result = getFilterQueryParam(filter);

      expect(result).toBeDefined();
    });

    it("should return query param for channel filter", () => {
      const filter = {
        name: "channel" as const,
        value: "channel-1",
      } as any;

      const result = getFilterQueryParam(filter);

      expect(result).toBeDefined();
    });
  });
});
