import { ChannelCollectionData } from "@dashboard/channels/utils";
import { mapEdgesToItems } from "@dashboard/utils/maps";

import {
  createChannelsChangeHandler,
  getAssignedProductIdsToCollection,
  getProductsFromSearchResults,
} from "./utils";

// Mock dependencies
jest.mock("@dashboard/utils/maps");

const mockMapEdgesToItems = mapEdgesToItems as jest.MockedFunction<typeof mapEdgesToItems>;

describe("utils", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createChannelsChangeHandler", () => {
    it("should update channel data and trigger change", () => {
      // Arrange
      const channelListings: ChannelCollectionData[] = [
        {
          id: "channel-1",
          name: "Channel 1",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
        {
          id: "channel-2",
          name: "Channel 2",
          isPublished: false,
          publishedAt: null,
        },
      ];

      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(
        channelListings,
        updateChannels,
        triggerChange,
      );

      const updatedData: Omit<ChannelCollectionData, "name" | "id"> = {
        isPublished: false,
        publishedAt: "2023-06-15",
      };

      // Act
      handler("channel-1", updatedData);

      // Assert
      expect(updateChannels).toHaveBeenCalledTimes(1);
      expect(updateChannels).toHaveBeenCalledWith([
        {
          id: "channel-1",
          name: "Channel 1",
          isPublished: false,
          publishedAt: "2023-06-15",
        },
        {
          id: "channel-2",
          name: "Channel 2",
          isPublished: false,
          publishedAt: null,
        },
      ]);
      expect(triggerChange).toHaveBeenCalledTimes(1);
    });

    it("should update first channel in the list", () => {
      // Arrange
      const channelListings: ChannelCollectionData[] = [
        {
          id: "first",
          name: "First Channel",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
        {
          id: "second",
          name: "Second Channel",
          isPublished: true,
          publishedAt: "2023-02-01",
        },
      ];

      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(
        channelListings,
        updateChannels,
        triggerChange,
      );

      // Act
      handler("first", { isPublished: false, publishedAt: null });

      // Assert
      expect(updateChannels).toHaveBeenCalledWith([
        {
          id: "first",
          name: "First Channel",
          isPublished: false,
          publishedAt: null,
        },
        {
          id: "second",
          name: "Second Channel",
          isPublished: true,
          publishedAt: "2023-02-01",
        },
      ]);
    });

    it("should update last channel in the list", () => {
      // Arrange
      const channelListings: ChannelCollectionData[] = [
        {
          id: "first",
          name: "First Channel",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
        {
          id: "last",
          name: "Last Channel",
          isPublished: true,
          publishedAt: "2023-02-01",
        },
      ];

      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(
        channelListings,
        updateChannels,
        triggerChange,
      );

      // Act
      handler("last", { isPublished: false, publishedAt: "2023-12-31" });

      // Assert
      expect(updateChannels).toHaveBeenCalledWith([
        {
          id: "first",
          name: "First Channel",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
        {
          id: "last",
          name: "Last Channel",
          isPublished: false,
          publishedAt: "2023-12-31",
        },
      ]);
    });

    it("should update middle channel in the list", () => {
      // Arrange
      const channelListings: ChannelCollectionData[] = [
        {
          id: "first",
          name: "First Channel",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
        {
          id: "middle",
          name: "Middle Channel",
          isPublished: true,
          publishedAt: "2023-02-01",
        },
        {
          id: "last",
          name: "Last Channel",
          isPublished: true,
          publishedAt: "2023-03-01",
        },
      ];

      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(
        channelListings,
        updateChannels,
        triggerChange,
      );

      // Act
      handler("middle", { isPublished: false, publishedAt: null });

      // Assert
      expect(updateChannels).toHaveBeenCalledWith([
        {
          id: "first",
          name: "First Channel",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
        {
          id: "middle",
          name: "Middle Channel",
          isPublished: false,
          publishedAt: null,
        },
        {
          id: "last",
          name: "Last Channel",
          isPublished: true,
          publishedAt: "2023-03-01",
        },
      ]);
    });

    it("should handle single channel list", () => {
      // Arrange
      const channelListings: ChannelCollectionData[] = [
        {
          id: "only",
          name: "Only Channel",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
      ];

      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(
        channelListings,
        updateChannels,
        triggerChange,
      );

      // Act
      handler("only", { isPublished: false, publishedAt: null });

      // Assert
      expect(updateChannels).toHaveBeenCalledWith([
        {
          id: "only",
          name: "Only Channel",
          isPublished: false,
          publishedAt: null,
        },
      ]);
      expect(triggerChange).toHaveBeenCalledTimes(1);
    });

    it("should preserve other channel properties", () => {
      // Arrange
      const channelListings: ChannelCollectionData[] = [
        {
          id: "channel-1",
          name: "Channel 1",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
      ];

      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(
        channelListings,
        updateChannels,
        triggerChange,
      );

      // Act
      handler("channel-1", { isPublished: false, publishedAt: "2023-05-01" });

      // Assert
      const updatedChannels = updateChannels.mock.calls[0][0];

      expect(updatedChannels[0].name).toBe("Channel 1");
      expect(updatedChannels[0].id).toBe("channel-1");
    });

    it("should toggle isPublished from false to true", () => {
      // Arrange
      const channelListings: ChannelCollectionData[] = [
        {
          id: "channel-1",
          name: "Channel 1",
          isPublished: false,
          publishedAt: null,
        },
      ];

      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(
        channelListings,
        updateChannels,
        triggerChange,
      );

      // Act
      handler("channel-1", { isPublished: true, publishedAt: "2023-07-01" });

      // Assert
      expect(updateChannels).toHaveBeenCalledWith([
        {
          id: "channel-1",
          name: "Channel 1",
          isPublished: true,
          publishedAt: "2023-07-01",
        },
      ]);
    });

    it("should handle multiple channels with mixed published states", () => {
      // Arrange
      const channelListings: ChannelCollectionData[] = [
        {
          id: "channel-1",
          name: "Channel 1",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
        {
          id: "channel-2",
          name: "Channel 2",
          isPublished: false,
          publishedAt: null,
        },
        {
          id: "channel-3",
          name: "Channel 3",
          isPublished: true,
          publishedAt: "2023-03-01",
        },
      ];

      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(
        channelListings,
        updateChannels,
        triggerChange,
      );

      // Act
      handler("channel-2", { isPublished: true, publishedAt: "2023-02-15" });

      // Assert
      expect(updateChannels).toHaveBeenCalledWith([
        {
          id: "channel-1",
          name: "Channel 1",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
        {
          id: "channel-2",
          name: "Channel 2",
          isPublished: true,
          publishedAt: "2023-02-15",
        },
        {
          id: "channel-3",
          name: "Channel 3",
          isPublished: true,
          publishedAt: "2023-03-01",
        },
      ]);
    });

    it("should handle unpublishing with null publishedAt", () => {
      // Arrange
      const channelListings: ChannelCollectionData[] = [
        {
          id: "channel-1",
          name: "Channel 1",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
      ];

      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(
        channelListings,
        updateChannels,
        triggerChange,
      );

      // Act
      handler("channel-1", { isPublished: false, publishedAt: null });

      // Assert
      expect(updateChannels).toHaveBeenCalledWith([
        {
          id: "channel-1",
          name: "Channel 1",
          isPublished: false,
          publishedAt: null,
        },
      ]);
    });

    it("should update publishedAt while keeping isPublished true", () => {
      // Arrange
      const channelListings: ChannelCollectionData[] = [
        {
          id: "channel-1",
          name: "Channel 1",
          isPublished: true,
          publishedAt: "2023-01-01",
        },
      ];

      const updateChannels = jest.fn();
      const triggerChange = jest.fn();

      const handler = createChannelsChangeHandler(
        channelListings,
        updateChannels,
        triggerChange,
      );

      // Act
      handler("channel-1", { isPublished: true, publishedAt: "2023-08-15" });

      // Assert
      expect(updateChannels).toHaveBeenCalledWith([
        {
          id: "channel-1",
          name: "Channel 1",
          isPublished: true,
          publishedAt: "2023-08-15",
        },
      ]);
    });
  });

  describe("getAssignedProductIdsToCollection", () => {
    it("should return empty object when queryData is undefined", () => {
      // Arrange
      const collection: any = {
        id: "collection-1",
        name: "Test Collection",
      };

      // Act
      const result = getAssignedProductIdsToCollection(collection, undefined);

      // Assert
      expect(result).toEqual({});
    });

    it("should return empty object when collection is undefined", () => {
      // Arrange
      const queryData: any = {
        edges: [],
      };

      // Act
      const result = getAssignedProductIdsToCollection(undefined, queryData);

      // Assert
      expect(result).toEqual({});
    });

    it("should return empty object when collection is null", () => {
      // Arrange
      const queryData: any = {
        edges: [],
      };

      // Act
      const result = getAssignedProductIdsToCollection(null, queryData);

      // Assert
      expect(result).toEqual({});
    });

    it("should return empty object when both are undefined", () => {
      // Act
      const result = getAssignedProductIdsToCollection(undefined, undefined);

      // Assert
      expect(result).toEqual({});
    });

    it("should return product ids that belong to the collection", () => {
      // Arrange
      const collection: any = {
        id: "collection-1",
        name: "Test Collection",
      };

      const queryData: any = {
        edges: [
          {
            node: {
              id: "product-1",
              collections: [{ id: "collection-1" }],
            },
          },
          {
            node: {
              id: "product-2",
              collections: [{ id: "collection-1" }],
            },
          },
        ],
      };

      // Act
      const result = getAssignedProductIdsToCollection(collection, queryData);

      // Assert
      expect(result).toEqual({
        "product-1": true,
        "product-2": true,
      });
    });

    it("should filter out products not in the collection", () => {
      // Arrange
      const collection: any = {
        id: "collection-1",
        name: "Test Collection",
      };

      const queryData: any = {
        edges: [
          {
            node: {
              id: "product-1",
              collections: [{ id: "collection-1" }],
            },
          },
          {
            node: {
              id: "product-2",
              collections: [{ id: "collection-2" }],
            },
          },
          {
            node: {
              id: "product-3",
              collections: [{ id: "collection-1" }],
            },
          },
        ],
      };

      // Act
      const result = getAssignedProductIdsToCollection(collection, queryData);

      // Assert
      expect(result).toEqual({
        "product-1": true,
        "product-3": true,
      });
    });

    it("should handle products with multiple collections", () => {
      // Arrange
      const collection: any = {
        id: "collection-1",
        name: "Test Collection",
      };

      const queryData: any = {
        edges: [
          {
            node: {
              id: "product-1",
              collections: [
                { id: "collection-1" },
                { id: "collection-2" },
                { id: "collection-3" },
              ],
            },
          },
          {
            node: {
              id: "product-2",
              collections: [{ id: "collection-2" }, { id: "collection-3" }],
            },
          },
        ],
      };

      // Act
      const result = getAssignedProductIdsToCollection(collection, queryData);

      // Assert
      expect(result).toEqual({
        "product-1": true,
      });
    });

    it("should return empty object when no products match", () => {
      // Arrange
      const collection: any = {
        id: "collection-1",
        name: "Test Collection",
      };

      const queryData: any = {
        edges: [
          {
            node: {
              id: "product-1",
              collections: [{ id: "collection-2" }],
            },
          },
          {
            node: {
              id: "product-2",
              collections: [{ id: "collection-3" }],
            },
          },
        ],
      };

      // Act
      const result = getAssignedProductIdsToCollection(collection, queryData);

      // Assert
      expect(result).toEqual({});
    });

    it("should handle empty edges array", () => {
      // Arrange
      const collection: any = {
        id: "collection-1",
        name: "Test Collection",
      };

      const queryData: any = {
        edges: [],
      };

      // Act
      const result = getAssignedProductIdsToCollection(collection, queryData);

      // Assert
      expect(result).toEqual({});
    });

    it("should handle products with empty collections array", () => {
      // Arrange
      const collection: any = {
        id: "collection-1",
        name: "Test Collection",
      };

      const queryData: any = {
        edges: [
          {
            node: {
              id: "product-1",
              collections: [],
            },
          },
        ],
      };

      // Act
      const result = getAssignedProductIdsToCollection(collection, queryData);

      // Assert
      expect(result).toEqual({});
    });

    it("should handle products with null collections", () => {
      // Arrange
      const collection: any = {
        id: "collection-1",
        name: "Test Collection",
      };

      const queryData: any = {
        edges: [
          {
            node: {
              id: "product-1",
              collections: null,
            },
          },
        ],
      };

      // Act
      const result = getAssignedProductIdsToCollection(collection, queryData);

      // Assert
      expect(result).toEqual({});
    });

    it("should handle single product in collection", () => {
      // Arrange
      const collection: any = {
        id: "collection-1",
        name: "Test Collection",
      };

      const queryData: any = {
        edges: [
          {
            node: {
              id: "product-1",
              collections: [{ id: "collection-1" }],
            },
          },
        ],
      };

      // Act
      const result = getAssignedProductIdsToCollection(collection, queryData);

      // Assert
      expect(result).toEqual({
        "product-1": true,
      });
    });
  });

  describe("getProductsFromSearchResults", () => {
    it("should return empty array when searchResults is undefined", () => {
      // Act
      const result = getProductsFromSearchResults(undefined);

      // Assert
      expect(result).toEqual([]);
    });

    it("should return empty array when search property is undefined", () => {
      // Arrange
      const searchResults: any = {
        search: undefined,
      };

      // Act
      const result = getProductsFromSearchResults(searchResults);

      // Assert
      expect(result).toEqual([]);
    });

    it("should return empty array when search is null", () => {
      // Arrange
      const searchResults: any = {
        search: null,
      };

      // Act
      const result = getProductsFromSearchResults(searchResults);

      // Assert
      expect(result).toEqual([]);
    });

    it("should return products from search results", () => {
      // Arrange
      const searchResults: any = {
        search: {
          edges: [
            { node: { id: "product-1", name: "Product 1" } },
            { node: { id: "product-2", name: "Product 2" } },
          ],
        },
      };

      const mappedProducts = [
        { id: "product-1", name: "Product 1" },
        { id: "product-2", name: "Product 2" },
      ];

      mockMapEdgesToItems.mockReturnValue(mappedProducts);

      // Act
      const result = getProductsFromSearchResults(searchResults);

      // Assert
      expect(mockMapEdgesToItems).toHaveBeenCalledWith(searchResults.search);
      expect(result).toEqual(mappedProducts);
    });

    it("should filter out products without id", () => {
      // Arrange
      const searchResults: any = {
        search: {
          edges: [
            { node: { id: "product-1", name: "Product 1" } },
            { node: { id: null, name: "Product 2" } },
            { node: { id: "product-3", name: "Product 3" } },
          ],
        },
      };

      const mappedProducts = [
        { id: "product-1", name: "Product 1" },
        { id: null, name: "Product 2" },
        { id: "product-3", name: "Product 3" },
      ];

      mockMapEdgesToItems.mockReturnValue(mappedProducts);

      // Act
      const result = getProductsFromSearchResults(searchResults);

      // Assert
      expect(result).toEqual([
        { id: "product-1", name: "Product 1" },
        { id: "product-3", name: "Product 3" },
      ]);
    });

    it("should handle empty search results", () => {
      // Arrange
      const searchResults: any = {
        search: {
          edges: [],
        },
      };

      mockMapEdgesToItems.mockReturnValue([]);

      // Act
      const result = getProductsFromSearchResults(searchResults);

      // Assert
      expect(result).toEqual([]);
    });

    it("should handle mapEdgesToItems returning null", () => {
        // Arrange
        const searchResults: any = {
            search: {
            edges: [],
            },
        };

        mockMapEdgesToItems.mockReturnValue(null);

        // Act
        const result = getProductsFromSearchResults(searchResults);

        // Assert
        expect(result).toBeUndefined();
    });

    it("should handle mapEdgesToItems returning undefined", () => {
        // Arrange
        const searchResults: any = {
            search: {
            edges: [],
            },
        };

        mockMapEdgesToItems.mockReturnValue(undefined as any);

        // Act
        const result = getProductsFromSearchResults(searchResults);

        // Assert
        expect(result).toBeUndefined();
    });

    it("should filter out products with empty string id", () => {
      // Arrange
      const searchResults: any = {
        search: {
          edges: [
            { node: { id: "product-1", name: "Product 1" } },
            { node: { id: "", name: "Product 2" } },
            { node: { id: "product-3", name: "Product 3" } },
          ],
        },
      };

      const mappedProducts = [
        { id: "product-1", name: "Product 1" },
        { id: "", name: "Product 2" },
        { id: "product-3", name: "Product 3" },
      ];

      mockMapEdgesToItems.mockReturnValue(mappedProducts);

      // Act
      const result = getProductsFromSearchResults(searchResults);

      // Assert
      expect(result).toEqual([
        { id: "product-1", name: "Product 1" },
        { id: "product-3", name: "Product 3" },
      ]);
    });

    it("should handle products with undefined id", () => {
      // Arrange
      const searchResults: any = {
        search: {
          edges: [
            { node: { id: "product-1", name: "Product 1" } },
            { node: { id: undefined, name: "Product 2" } },
          ],
        },
      };

      const mappedProducts = [
        { id: "product-1", name: "Product 1" },
        { id: undefined, name: "Product 2" },
      ];

      mockMapEdgesToItems.mockReturnValue(mappedProducts);

      // Act
      const result = getProductsFromSearchResults(searchResults);

      // Assert
      expect(result).toEqual([{ id: "product-1", name: "Product 1" }]);
    });

    it("should return single product with valid id", () => {
      // Arrange
      const searchResults: any = {
        search: {
          edges: [{ node: { id: "product-1", name: "Product 1" } }],
        },
      };

      const mappedProducts = [{ id: "product-1", name: "Product 1" }];

      mockMapEdgesToItems.mockReturnValue(mappedProducts);

      // Act
      const result = getProductsFromSearchResults(searchResults);

      // Assert
      expect(result).toEqual(mappedProducts);
    });
  });
});