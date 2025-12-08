/* eslint-disable @typescript-eslint/no-require-imports */
// utils.test.ts

import {
  createChannelsChangeHandler,
  getAssignedProductIdsToCollection,
  getProductsFromSearchResults,
} from "./utils";

jest.mock("@dashboard/utils/maps", () => ({
  mapEdgesToItems: jest.fn(),
}));

const mapEdgesToItems = require("@dashboard/utils/maps").mapEdgesToItems;

describe("utils.ts", () => {
  describe("createChannelsChangeHandler", () => {
    it("actualiza el canal dado su id y llama update+triggerChange con la data correcta", () => {
      const initialChannels = [
        {
          id: "ch1",
          name: "Canal 1",
          isPublished: true,
          publishedAt: "2024-01-01T00:00:00Z",
        },
        {
          id: "ch2",
          name: "Canal 2",
          isPublished: false,
          publishedAt: null,
        },
      ];
      const updateMock = jest.fn();
      const triggerMock = jest.fn();

      const handler = createChannelsChangeHandler(initialChannels, updateMock, triggerMock);

      // Simula cambio sobre el canal ch2
      handler("ch2", {
        isPublished: true,
        publishedAt: "2025-01-01T00:00:00Z",
      });

      expect(updateMock).toHaveBeenCalledWith([
        {
          id: "ch1",
          name: "Canal 1",
          isPublished: true,
          publishedAt: "2024-01-01T00:00:00Z",
        },
        {
          id: "ch2",
          name: "Canal 2",
          isPublished: true,
          publishedAt: "2025-01-01T00:00:00Z",
        },
      ]);
      expect(triggerMock).toHaveBeenCalled();
    });

    it("no rompe si la id no existe", () => {
      const initialChannels = [
        {
          id: "ch1",
          name: "C1",
          isPublished: true,
          publishedAt: "2024-01-01T00:00:00Z",
        },
      ];
      const updateMock = jest.fn();
      const triggerMock = jest.fn();
      const handler = createChannelsChangeHandler(initialChannels, updateMock, triggerMock);

      // Intentar actualizar canal inexistente
      handler("notfound", {
        isPublished: false,
        publishedAt: null,
      });

      expect(updateMock).toHaveBeenCalled();
      expect(triggerMock).toHaveBeenCalled();
    });
  });

  describe("getAssignedProductIdsToCollection", () => {
    const mockCollection = {
        __typename: "Collection" as const,
        id: "c123",
        slug: "coleccion-prueba",
        name: "Colección Prueba",
        description: "Descripción de la colección",
        seoDescription: "SEO desc",
        seoTitle: "SEO título",
        backgroundImage: {
            __typename: "Image" as const,
            alt: "alt",
            url: "https://test.com/img.jpg",
        },
        channelListings: [],
        metadata: [],
        privateMetadata: [],
    };

    const mockQueryData = {
        __typename: "ProductCountableConnection" as const,
        edges: [
            {
            __typename: "ProductCountableEdge" as const,
            node: {
                __typename: "Product" as const,
                id: "prod1",
                name: "Producto prod1",
                productType: {
                __typename: "ProductType" as const,
                id: "pt-prod1",
                name: "Tipo",
                },
                thumbnail: {
                __typename: "Image" as const,
                url: "https://mock.com/img1.jpg",
                },
                channelListings: [
                {
                    __typename: "ProductChannelListing" as const,
                    id: "chl1",
                    isPublished: true,
                    publishedAt: "2024-01-01T00:00:00Z",
                    isAvailableForPurchase: true,
                    availableForPurchaseAt: "2024-01-01T00:00:00Z",
                    visibleInListings: true,
                    channel: {
                    __typename: "Channel" as const,
                    id: "channel1",
                    name: "Channel 1",
                    currencyCode: "USD",
                    },
                },
                ],
                variants: [
                {
                    __typename: "ProductVariant" as const,
                    id: "var1",
                    name: "V1",
                    sku: "sku1",
                    product: {
                    __typename: "Product" as const,
                    id: "prod1",
                    name: "Producto prod1",
                    thumbnail: { __typename: "Image" as const, url: "https://mock.com/img1.jpg" },
                    productType: {
                        __typename: "ProductType" as const,
                        id: "pt-prod1",
                        name: "Tipo",
                    },
                    },
                    channelListings: [
                    {
                        __typename: "ProductVariantChannelListing" as const,
                        channel: {
                        __typename: "Channel" as const,
                        id: "channel1",
                        isActive: true,
                        name: "Channel1",
                        currencyCode: "USD",
                        },
                        price: {
                        __typename: "Money" as const,
                        amount: 9.99,
                        currency: "USD",
                        },
                    },
                    ],
                },
                ],
                collections: [
                { __typename: "Collection" as const, id: "c123" },
                { __typename: "Collection" as const, id: "c456" },
                ],
            },
            },
            {
            __typename: "ProductCountableEdge" as const,
            node: {
                __typename: "Product" as const,
                id: "prod2",
                name: "Producto prod2",
                productType: {
                __typename: "ProductType" as const,
                id: "pt-prod2",
                name: "Tipo",
                },
                thumbnail: {
                __typename: "Image" as const,
                url: "https://mock.com/img2.jpg",
                },
                channelListings: [],
                variants: [],
                collections: [
                { __typename: "Collection" as const, id: "c456" },
                ],
            },
            },
            {
            __typename: "ProductCountableEdge" as const,
            node: {
                __typename: "Product" as const,
                id: "prod3",
                name: "Producto prod3",
                productType: {
                __typename: "ProductType" as const,
                id: "pt-prod3",
                name: "Tipo",
                },
                thumbnail: {
                __typename: "Image" as const,
                url: "https://mock.com/img3.jpg",
                },
                channelListings: [],
                variants: [],
                collections: [
                { __typename: "Collection" as const, id: "c123" },
                ],
            },
            },
        ],
        pageInfo: {
            __typename: "PageInfo" as const,
            endCursor: null,
            hasNextPage: false,
            hasPreviousPage: false,
            startCursor: null,
        },      
    };

    it("devuelve un objeto con ids de productos asignados a la colección dada", () => {
      const ids = getAssignedProductIdsToCollection(mockCollection, mockQueryData);

      expect(ids).toEqual({
        prod1: true,
        prod3: true,
      });
      expect(ids).not.toHaveProperty("prod2");
    });

    it("devuelve {} si collection es null", () => {
      expect(getAssignedProductIdsToCollection(null as any, mockQueryData)).toEqual({});
    });

    it("devuelve {} si queryData es undefined", () => {
      expect(getAssignedProductIdsToCollection(mockCollection, undefined)).toEqual({});
    });
  });

  describe("getProductsFromSearchResults", () => {
    it("devuelve productos sin falsy ids", () => {
      mapEdgesToItems.mockReturnValue([
        { id: "1", name: "foo" },
        { id: "", name: "bar" },
        { id: "2", name: "baz" },
      ]);
      // searchResults debe tener .search (aunque para el mock no importa su contenido)
      expect(getProductsFromSearchResults({ search: {} } as any)).toEqual([
        { id: "1", name: "foo" },
        { id: "2", name: "baz" },
      ]);
    });

    it("devuelve [] si searchResults o search es falsy", () => {
      expect(getProductsFromSearchResults(undefined)).toEqual([]);
      expect(getProductsFromSearchResults({} as any)).toEqual([]);
      expect(getProductsFromSearchResults({ search: undefined } as any)).toEqual([]);
    });
  });
});