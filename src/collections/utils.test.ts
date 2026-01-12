import { ChannelCollectionData } from "@dashboard/channels/utils";
import { CollectionDetailsQuery, SearchProductsQuery } from "@dashboard/graphql";

import {
  createChannelsChangeHandler,
  getAssignedProductIdsToCollection,
  getProductsFromSearchResults,
} from "./utils";

describe("collections/utils", () => {
  describe("createChannelsChangeHandler", () => {
    it("should update channel data and trigger change", () => {
      const channelListings: ChannelCollectionData[] = [
        { id: "1", name: "Channel 1", isPublished: true, publicationDate: null } as any,
        { id: "2", name: "Channel 2", isPublished: false, publicationDate: null } as any,
      ];
      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(channelListings, updateChannels, triggerChange);

      handler("1", { isPublished: false, publicationDate: "2024-01-01" } as any);

      expect(updateChannels).toHaveBeenCalledWith([
        { id: "1", name: "Channel 1", isPublished: false, publicationDate: "2024-01-01" },
        { id: "2", name: "Channel 2", isPublished: false, publicationDate: null },
      ]);
      expect(triggerChange).toHaveBeenCalled();
    });

    it("should update first channel in list", () => {
      const channelListings: ChannelCollectionData[] = [
        { id: "1", name: "Channel 1", isPublished: true, publicationDate: null } as any,
        { id: "2", name: "Channel 2", isPublished: false, publicationDate: null } as any,
      ];
      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(channelListings, updateChannels, triggerChange);

      handler("1", { isPublished: false, publicationDate: null } as any);

      expect(updateChannels).toHaveBeenCalledWith([
        { id: "1", name: "Channel 1", isPublished: false, publicationDate: null },
        { id: "2", name: "Channel 2", isPublished: false, publicationDate: null },
      ]);
    });

    it("should update last channel in list", () => {
      const channelListings: ChannelCollectionData[] = [
        { id: "1", name: "Channel 1", isPublished: true, publicationDate: null } as any,
        { id: "2", name: "Channel 2", isPublished: false, publicationDate: null } as any,
      ];
      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(channelListings, updateChannels, triggerChange);

      handler("2", { isPublished: true, publicationDate: "2024-12-31" } as any);

      expect(updateChannels).toHaveBeenCalledWith([
        { id: "1", name: "Channel 1", isPublished: true, publicationDate: null },
        { id: "2", name: "Channel 2", isPublished: true, publicationDate: "2024-12-31" },
      ]);
    });

    it("should preserve other channel properties", () => {
      const channelListings: ChannelCollectionData[] = [
        { id: "1", name: "Channel 1", isPublished: true, publicationDate: "2024-01-01" } as any,
      ];
      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(channelListings, updateChannels, triggerChange);

      handler("1", { isPublished: false, publicationDate: null } as any);

      expect(updateChannels).toHaveBeenCalledWith([
        { id: "1", name: "Channel 1", isPublished: false, publicationDate: null },
      ]);
    });
  });

  describe("getAssignedProductIdsToCollection", () => {
    it("should return empty object when queryData is undefined", () => {
      const collection = { id: "collection-1" } as any;

      const result = getAssignedProductIdsToCollection(collection, undefined);

      expect(result).toEqual({});
    });

    it("should return empty object when collection is null", () => {
      const queryData = { edges: [] } as any;

      const result = getAssignedProductIdsToCollection(null, queryData);

      expect(result).toEqual({});
    });

    it("should return product IDs that belong to collection", () => {
      const collection = { id: "collection-1" } as CollectionDetailsQuery["collection"];
      const queryData = {
        edges: [
          {
            node: {
              id: "product-1",
              collections: [{ id: "collection-1" }, { id: "collection-2" }],
            },
          },
          {
            node: {
              id: "product-2",
              collections: [{ id: "collection-3" }],
            },
          },
          {
            node: {
              id: "product-3",
              collections: [{ id: "collection-1" }],
            },
          },
        ],
      } as any;

      const result = getAssignedProductIdsToCollection(collection, queryData);

      expect(result).toEqual({
        "product-1": true,
        "product-3": true,
      });
    });

    it("should handle empty edges array", () => {
      const collection = { id: "collection-1" } as any;
      const queryData = { edges: [] } as any;

      const result = getAssignedProductIdsToCollection(collection, queryData);

      expect(result).toEqual({});
    });

    it("should handle products without collections", () => {
      const collection = { id: "collection-1" } as any;
      const queryData = {
        edges: [
          {
            node: {
              id: "product-1",
              collections: [],
            },
          },
        ],
      } as any;

      const result = getAssignedProductIdsToCollection(collection, queryData);

      expect(result).toEqual({});
    });
  });

  describe("getProductsFromSearchResults", () => {
    it("should return empty array when searchResults is undefined", () => {
      const result = getProductsFromSearchResults(undefined);

      expect(result).toEqual([]);
    });

    it("should return empty array when search is null", () => {
      const searchResults = { search: null } as any;

      const result = getProductsFromSearchResults(searchResults);

      expect(result).toEqual([]);
    });

    it("should return products from search results", () => {
      const searchResults = {
        search: {
          edges: [
            { node: { id: "product-1", name: "Product 1" } },
            { node: { id: "product-2", name: "Product 2" } },
            { node: { id: "product-3", name: "Product 3" } },
          ],
        },
      } as any;

      const result = getProductsFromSearchResults(searchResults);

      expect(result).toHaveLength(3);
      expect(result[0].id).toBe("product-1");
      expect(result[1].id).toBe("product-2");
      expect(result[2].id).toBe("product-3");
    });

    it("should filter out products without id", () => {
      const searchResults = {
        search: {
          edges: [
            { node: { id: "product-1", name: "Product 1" } },
            { node: { id: null, name: "Product 2" } },
            { node: { id: "product-3", name: "Product 3" } },
          ],
        },
      } as any;

      const result = getProductsFromSearchResults(searchResults);

      expect(result).toHaveLength(2);
      expect(result[0].id).toBe("product-1");
      expect(result[1].id).toBe("product-3");
    });

    it("should handle empty edges", () => {
      const searchResults = {
        search: {
          edges: [],
        },
      } as any;

      const result = getProductsFromSearchResults(searchResults);

      expect(result).toEqual([]);
    });
  });
});
