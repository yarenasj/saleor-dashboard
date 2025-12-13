import { ApolloQueryResult } from "@apollo/client";
import {
  AttributeEntityTypeEnum,
} from "@dashboard/graphql";

import * as ConstantsModule from "../../constants";
import * as HandlerModule from "../Handler";
import {
  createInitialAttributeState,
  createInitialCollectionState,
  createInitialOrderState,
  createInitialPageState,
  createInitialProductStateFromData,
  createInitialVoucherState,
  mergeInitialProductsStateReferenceAttributes,
  ReferenceAttributeChoices,
} from "./helpers";
import {
  InitialAttributesAPIResponse,
  InitialCollectionAPIResponse,
  InitialOrderAPIResponse,
  InitialPageAPIResponse,
  InitialProductAPIResponse,
  InitialVoucherAPIResponse,
} from "./types";

// Mock dependencies
jest.mock("../../constants", () => ({
  createBooleanOptions: jest.fn(() => [
    { label: "Yes", value: "true", slug: "true" },
    { label: "No", value: "false", slug: "false" },
  ]),
}));

jest.mock("../Handler", () => ({
  createOptionsFromAPI: jest.fn((edges: any[]) =>
    edges.map(({ node }) => ({
      label: node.name || node.title,
      value: node.id,
      slug: node.slug,
    })),
  ),
}));

describe("helpers", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createInitialProductStateFromData", () => {
    const mockChannelQuery: ApolloQueryResult<any> = {
      data: {
        channels: [
          { id: "ch1", name: "US Channel", slug: "us-channel" },
          { id: "ch2", name: "EU Channel", slug: "eu-channel" },
          { id: "ch3", name: "UK Channel", slug: "uk-channel" },
        ],
      },
      loading: false,
      networkStatus: 7,
    };
    const mockCollectionQuery: ApolloQueryResult<any> = {
      data: {
        collections: {
          edges: [
            { node: { id: "col1", name: "Collection 1", slug: "collection-1" } },
            { node: { id: "col2", name: "Collection 2", slug: "collection-2" } },
          ],
        },
      },
      loading: false,
      networkStatus: 7,
    };
    const mockCategoryQuery: ApolloQueryResult<any> = {
      data: {
        categories: {
          edges: [
            { node: { id: "cat1", name: "Category 1", slug: "category-1" } },
            { node: { id: "cat2", name: "Category 2", slug: "category-2" } },
          ],
        },
      },
      loading: false,
      networkStatus: 7,
    };
    const mockProductTypeQuery: ApolloQueryResult<any> = {
      data: {
        productTypes: {
          edges: [
            { node: { id: "pt1", name: "Product Type 1", slug: "product-type-1" } },
            { node: { id: "pt2", name: "Product Type 2", slug: "product-type-2" } },
          ],
        },
      },
      loading: false,
      networkStatus: 7,
    };
    const mockAttributeQuery: ApolloQueryResult<any> = {
      data: {
        attributes: {
          edges: [
            {
              node: {
                id: "attr1",
                name: "Color",
                slug: "color",
                inputType: "DROPDOWN",
                entityType: AttributeEntityTypeEnum.PRODUCT,
                choices: {
                  edges: [
                    { node: { id: "choice1", name: "Red", slug: "red" } },
                    { node: { id: "choice2", name: "Blue", slug: "blue" } },
                  ],
                },
              },
            },
          ],
        },
      },
      loading: false,
      networkStatus: 7,
    };
    const mockBooleanAttributeQuery: ApolloQueryResult<any> = {
      data: {
        attributes: {
          edges: [
            {
              node: {
                id: "attr2",
                name: "In Stock",
                slug: "in-stock",
                inputType: "BOOLEAN",
                entityType: AttributeEntityTypeEnum.PRODUCT,
                choices: {
                  edges: [],
                },
              },
            },
          ],
        },
      },
      loading: false,
      networkStatus: 7,
    };

    it("should create initial product state with channel data", () => {
      // Arrange
      const data: InitialProductAPIResponse[] = [mockChannelQuery];
      const channels = ["us-channel", "eu-channel"];

      // Act
      const result = createInitialProductStateFromData(data, channels);

      // Assert
      expect(result.channel).toEqual([
        { label: "US Channel", value: "ch1", slug: "us-channel" },
        { label: "EU Channel", value: "ch2", slug: "eu-channel" },
      ]);
      expect(result.channel).toHaveLength(2);
    });

    it("should filter channels by provided channel slugs", () => {
      // Arrange
      const data: InitialProductAPIResponse[] = [mockChannelQuery];
      const channels = ["us-channel"];

      // Act
      const result = createInitialProductStateFromData(data, channels);

      // Assert
      expect(result.channel).toEqual([
        { label: "US Channel", value: "ch1", slug: "us-channel" },
      ]);
      expect(result.channel).toHaveLength(1);
    });

    it("should create initial product state with collection data", () => {
      // Arrange
      const data: InitialProductAPIResponse[] = [mockCollectionQuery];

      // Act
      const result = createInitialProductStateFromData(data, []);

      // Assert
      expect(HandlerModule.createOptionsFromAPI).toHaveBeenCalledWith(
        mockCollectionQuery.data.collections.edges,
      );
      expect(result.collection).toHaveLength(2);
    });

    it("should create initial product state with category data", () => {
      // Arrange
      const data: InitialProductAPIResponse[] = [mockCategoryQuery];

      // Act
      const result = createInitialProductStateFromData(data, []);

      // Assert
      expect(HandlerModule.createOptionsFromAPI).toHaveBeenCalledWith(
        mockCategoryQuery.data.categories.edges,
      );
      expect(result.category).toHaveLength(2);
    });

    it("should create initial product state with productType data", () => {
      // Arrange
      const data: InitialProductAPIResponse[] = [mockProductTypeQuery];

      // Act
      const result = createInitialProductStateFromData(data, []);

      // Assert
      expect(HandlerModule.createOptionsFromAPI).toHaveBeenCalledWith(
        mockProductTypeQuery.data.productTypes.edges,
      );
      expect(result.productType).toHaveLength(2);
    });

    it("should create initial product state with attribute data", () => {
      // Arrange
      const data: InitialProductAPIResponse[] = [mockAttributeQuery];

      // Act
      const result = createInitialProductStateFromData(data, []);

      // Assert
      expect(result.attribute).toBeDefined();
      expect(result.attribute.color).toBeDefined();
      expect(result.attribute.color.slug).toBe("color");
      expect(result.attribute.color.inputType).toBe("DROPDOWN");
      expect(result.attribute.color.entityType).toBe(AttributeEntityTypeEnum.PRODUCT);
      expect(result.attribute.color.choices).toHaveLength(2);
    });

    it("should create initial product state with boolean attribute data", () => {
      // Arrange
      const data: InitialProductAPIResponse[] = [mockBooleanAttributeQuery];

      // Act
      const result = createInitialProductStateFromData(data, []);

      // Assert
      expect(result.attribute).toBeDefined();
      expect(result.attribute["in-stock"]).toBeDefined();
      expect(result.attribute["in-stock"].inputType).toBe("BOOLEAN");
      expect(ConstantsModule.createBooleanOptions).toHaveBeenCalled();
      expect(result.attribute["in-stock"].choices).toHaveLength(2);
    });

    it("should create initial product state with all data types", () => {
      // Arrange
      const data: InitialProductAPIResponse[] = [
        mockChannelQuery,
        mockCollectionQuery,
        mockCategoryQuery,
        mockProductTypeQuery,
        mockAttributeQuery,
      ];
      const channels = ["us-channel"];

      // Act
      const result = createInitialProductStateFromData(data, channels);

      // Assert
      expect(result.channel).toHaveLength(1);
      expect(result.collection).toHaveLength(2);
      expect(result.category).toHaveLength(2);
      expect(result.productType).toHaveLength(2);
      expect(result.attribute.color).toBeDefined();
    });

    it("should create initial state with boolean options for standard fields", () => {
      // Arrange
      const data: InitialProductAPIResponse[] = [];

      // Act
      const result = createInitialProductStateFromData(data, []);

      // Assert
      expect(ConstantsModule.createBooleanOptions).toHaveBeenCalled();
      expect(result.isAvailable).toHaveLength(2);
      expect(result.isPublished).toHaveLength(2);
      expect(result.isVisibleInListing).toHaveLength(2);
      expect(result.hasCategory).toHaveLength(2);
      expect(result.giftCard).toHaveLength(2);
    });

    it("should handle empty data array", () => {
      // Arrange
      const data: InitialProductAPIResponse[] = [];

      // Act
      const result = createInitialProductStateFromData(data, []);

      // Assert
      expect(result.channel).toEqual([]);
      expect(result.collection).toEqual([]);
      expect(result.category).toEqual([]);
      expect(result.productType).toEqual([]);
      expect(result.attribute).toEqual({});
    });

    it("should handle null or undefined data in queries", () => {
      // Arrange
      const nullQuery: ApolloQueryResult<any> = {
        data: { channels: null },
        loading: false,
        networkStatus: 7,
      };
      const data: InitialProductAPIResponse[] = [nullQuery];

      // Act
      const result = createInitialProductStateFromData(data, ["us-channel"]);

      // Assert
      expect(result.channel).toEqual([]);
    });

    it("should skip attributes without slug", () => {
      // Arrange
      const attributeQueryWithoutSlug: ApolloQueryResult<any> = {
        data: {
          attributes: {
            edges: [
              {
                node: {
                  id: "attr1",
                  name: "Color",
                  slug: null,
                  inputType: "DROPDOWN",
                  choices: { edges: [] },
                },
              },
            ],
          },
        },
        loading: false,
        networkStatus: 7,
      };
      const data: InitialProductAPIResponse[] = [attributeQueryWithoutSlug];

      // Act
      const result = createInitialProductStateFromData(data, []);

      // Assert
      expect(result.attribute).toEqual({});
    });

    it("should skip attributes without inputType", () => {
      // Arrange
      const attributeQueryWithoutInputType: ApolloQueryResult<any> = {
        data: {
          attributes: {
            edges: [
              {
                node: {
                  id: "attr1",
                  name: "Color",
                  slug: "color",
                  inputType: null,
                  choices: { edges: [] },
                },
              },
            ],
          },
        },
        loading: false,
        networkStatus: 7,
      };
      const data: InitialProductAPIResponse[] = [attributeQueryWithoutInputType];

      // Act
      const result = createInitialProductStateFromData(data, []);

      // Assert
      expect(result.attribute).toEqual({});
    });

    it("should handle attribute without entityType", () => {
      // Arrange
      const attributeQueryWithoutEntityType: ApolloQueryResult<any> = {
        data: {
          attributes: {
            edges: [
              {
                node: {
                  id: "attr1",
                  name: "Color",
                  slug: "color",
                  inputType: "DROPDOWN",
                  entityType: null,
                  choices: { edges: [] },
                },
              },
            ],
          },
        },
        loading: false,
        networkStatus: 7,
      };
      const data: InitialProductAPIResponse[] = [attributeQueryWithoutEntityType];

      // Act
      const result = createInitialProductStateFromData(data, []);

      // Assert
      expect(result.attribute.color).toBeDefined();
      expect(result.attribute.color.entityType).toBeUndefined();
    });

    it("should handle attribute without name", () => {
      // Arrange
      const attributeQueryWithoutName: ApolloQueryResult<any> = {
        data: {
          attributes: {
            edges: [
              {
                node: {
                  id: "attr1",
                  name: null,
                  slug: "color",
                  inputType: "DROPDOWN",
                  choices: { edges: [] },
                },
              },
            ],
          },
        },
        loading: false,
        networkStatus: 7,
      };
      const data: InitialProductAPIResponse[] = [attributeQueryWithoutName];

      // Act
      const result = createInitialProductStateFromData(data, []);

      // Assert
      expect(result.attribute.color).toBeDefined();
      expect(result.attribute.color.label).toBe("");
    });
  });

  describe("mergeInitialProductsStateReferenceAttributes", () => {
    it("should merge reference attribute choices into initial state", () => {
      // Arrange
      const initialState = {
        channel: [],
        collection: [],
        category: [],
        productType: [],
        isAvailable: [],
        isPublished: [],
        isVisibleInListing: [],
        hasCategory: [],
        giftCard: [],
        attribute: {
          brand: {
            choices: [],
            slug: "brand",
            value: "attr1",
            label: "Brand",
            inputType: "REFERENCE" as const,
            entityType: AttributeEntityTypeEnum.PRODUCT,
          },
        },
      };
      const referenceChoices: ReferenceAttributeChoices[] = [
        {
          slug: "brand",
          itemOptions: [
            { label: "Brand A", value: "brand-a-id", slug: "brand-a" },
            { label: "Brand B", value: "brand-b-id", slug: "brand-b" },
          ],
        },
      ];

      // Act
      const result = mergeInitialProductsStateReferenceAttributes(initialState, referenceChoices);

      // Assert
      expect(result.attribute.brand.choices).toHaveLength(2);
      expect(result.attribute.brand.choices[0].label).toBe("Brand A");
      expect(result.attribute.brand.choices[1].label).toBe("Brand B");
    });

    it("should handle multiple reference attributes", () => {
      // Arrange
      const initialState = {
        channel: [],
        collection: [],
        category: [],
        productType: [],
        isAvailable: [],
        isPublished: [],
        isVisibleInListing: [],
        hasCategory: [],
        giftCard: [],
        attribute: {
          brand: {
            choices: [],
            slug: "brand",
            value: "attr1",
            label: "Brand",
            inputType: "REFERENCE" as const,
          },
          manufacturer: {
            choices: [],
            slug: "manufacturer",
            value: "attr2",
            label: "Manufacturer",
            inputType: "REFERENCE" as const,
          },
        },
      };
      const referenceChoices: ReferenceAttributeChoices[] = [
        {
          slug: "brand",
          itemOptions: [{ label: "Brand A", value: "brand-a-id", slug: "brand-a" }],
        },
        {
          slug: "manufacturer",
          itemOptions: [{ label: "Manufacturer A", value: "mfg-a-id", slug: "mfg-a" }],
        },
      ];

      // Act
      const result = mergeInitialProductsStateReferenceAttributes(initialState, referenceChoices);

      // Assert
      expect(result.attribute.brand.choices).toHaveLength(1);
      expect(result.attribute.manufacturer.choices).toHaveLength(1);
    });

    it("should skip reference choices for non-existent attributes", () => {
      // Arrange
      const initialState = {
        channel: [],
        collection: [],
        category: [],
        productType: [],
        isAvailable: [],
        isPublished: [],
        isVisibleInListing: [],
        hasCategory: [],
        giftCard: [],
        attribute: {},
      };
      const referenceChoices: ReferenceAttributeChoices[] = [
        {
          slug: "nonexistent",
          itemOptions: [{ label: "Item", value: "item-id", slug: "item" }],
        },
      ];

      // Act
      const result = mergeInitialProductsStateReferenceAttributes(initialState, referenceChoices);

      // Assert
      expect(result.attribute).toEqual({});
    });

    it("should handle empty reference choices array", () => {
      // Arrange
      const initialState = {
        channel: [],
        collection: [],
        category: [],
        productType: [],
        isAvailable: [],
        isPublished: [],
        isVisibleInListing: [],
        hasCategory: [],
        giftCard: [],
        attribute: {
          brand: {
            choices: [],
            slug: "brand",
            value: "attr1",
            label: "Brand",
            inputType: "REFERENCE" as const,
          },
        },
      };
      const referenceChoices: ReferenceAttributeChoices[] = [];

      // Act
      const result = mergeInitialProductsStateReferenceAttributes(initialState, referenceChoices);

      // Assert
      expect(result.attribute.brand.choices).toEqual([]);
    });

    it("should preserve originalSlug when provided in itemOptions", () => {
      // Arrange
      const initialState = {
        channel: [],
        collection: [],
        category: [],
        productType: [],
        isAvailable: [],
        isPublished: [],
        isVisibleInListing: [],
        hasCategory: [],
        giftCard: [],
        attribute: {
          brand: {
            choices: [],
            slug: "brand",
            value: "attr1",
            label: "Brand",
            inputType: "REFERENCE" as const,
          },
        },
      };
      const referenceChoices: ReferenceAttributeChoices[] = [
        {
          slug: "brand",
          itemOptions: [
            {
              label: "Brand A",
              value: "brand-a-id",
              slug: "brand-a",
              originalSlug: "original-brand-a",
            },
          ],
        },
      ];

      // Act
      const result = mergeInitialProductsStateReferenceAttributes(initialState, referenceChoices);

      // Assert
      expect(result.attribute.brand.choices[0]).toHaveProperty("originalSlug", "original-brand-a");
    });

    it("should not include originalSlug when not provided", () => {
      // Arrange
      const initialState = {
        channel: [],
        collection: [],
        category: [],
        productType: [],
        isAvailable: [],
        isPublished: [],
        isVisibleInListing: [],
        hasCategory: [],
        giftCard: [],
        attribute: {
          brand: {
            choices: [],
            slug: "brand",
            value: "attr1",
            label: "Brand",
            inputType: "REFERENCE" as const,
          },
        },
      };
      const referenceChoices: ReferenceAttributeChoices[] = [
        {
          slug: "brand",
          itemOptions: [{ label: "Brand A", value: "brand-a-id", slug: "brand-a" }],
        },
      ];

      // Act
      const result = mergeInitialProductsStateReferenceAttributes(initialState, referenceChoices);

      // Assert
      expect(result.attribute.brand.choices[0]).not.toHaveProperty("originalSlug");
    });
  });

  describe("createInitialOrderState", () => {
    const mockChannelsQuery: ApolloQueryResult<any> = {
      data: {
        channels: [
          { id: "ch1", name: "US Channel", slug: "us-channel" },
          { id: "ch2", name: "EU Channel", slug: "eu-channel" },
        ],
      },
      loading: false,
      networkStatus: 7,
    };

    it("should create initial order state with channels", () => {
      // Arrange
      const data: InitialOrderAPIResponse[] = [mockChannelsQuery];

      // Act
      const result = createInitialOrderState(data);

      // Assert
      expect(result.channels).toEqual([
        { label: "US Channel", value: "ch1", slug: "us-channel" },
        { label: "EU Channel", value: "ch2", slug: "eu-channel" },
      ]);
    });

    it("should create initial order state with default values", () => {
      // Arrange
      const data: InitialOrderAPIResponse[] = [];

      // Act
      const result = createInitialOrderState(data);

      // Assert
      expect(result.channels).toEqual([]);
      expect(result.paymentStatus).toEqual([]);
      expect(result.status).toEqual([]);
      expect(result.authorizeStatus).toEqual([]);
      expect(result.chargeStatus).toEqual([]);
      expect(result.isClickAndCollect).toHaveLength(2);
      expect(result.isPreorder).toHaveLength(2);
      expect(result.giftCardBought).toHaveLength(2);
      expect(result.giftCardUsed).toHaveLength(2);
      expect(result.ids).toEqual([]);
      expect(result.created).toBe("");
      expect(result.updatedAt).toBe("");
    });

    it("should handle null channels data", () => {
      // Arrange
      const nullQuery: ApolloQueryResult<any> = {
        data: { channels: null },
        loading: false,
        networkStatus: 7,
      };
      const data: InitialOrderAPIResponse[] = [nullQuery];

      // Act
      const result = createInitialOrderState(data);

      // Assert
      expect(result.channels).toEqual([]);
    });
  });

  describe("createInitialVoucherState", () => {
    const mockChannelsQuery: ApolloQueryResult<any> = {
      data: {
        channels: [
          { id: "ch1", name: "US Channel", slug: "us-channel" },
          { id: "ch2", name: "EU Channel", slug: "eu-channel" },
        ],
      },
      loading: false,
      networkStatus: 7,
    };

    it("should create initial voucher state with channels", () => {
      // Arrange
      const data: InitialVoucherAPIResponse[] = [mockChannelsQuery];

      // Act
      const result = createInitialVoucherState(data);

      // Assert
      expect(result.channels).toEqual([
        { label: "US Channel", value: "ch1", slug: "us-channel" },
        { label: "EU Channel", value: "ch2", slug: "eu-channel" },
      ]);
    });

    it("should create initial voucher state with default values", () => {
      // Arrange
      const data: InitialVoucherAPIResponse[] = [];

      // Act
      const result = createInitialVoucherState(data);

      // Assert
      expect(result.channels).toEqual([]);
      expect(result.discountType).toEqual([]);
      expect(result.voucherStatus).toEqual([]);
    });

    it("should handle null channels data", () => {
      // Arrange
      const nullQuery: ApolloQueryResult<any> = {
        data: { channels: null },
        loading: false,
        networkStatus: 7,
      };
      const data: InitialVoucherAPIResponse[] = [nullQuery];

      // Act
      const result = createInitialVoucherState(data);

      // Assert
      expect(result.channels).toEqual([]);
    });
  });

  describe("createInitialPageState", () => {
    const mockPageTypesQuery: ApolloQueryResult<any> = {
      data: {
        pageTypes: {
          edges: [
            { node: { id: "pt1", name: "Page Type 1", slug: "page-type-1" } },
            { node: { id: "pt2", name: "Page Type 2", slug: "page-type-2" } },
          ],
        },
      },
      loading: false,
      networkStatus: 7,
    };

    it("should create initial page state with pageTypes", () => {
      // Arrange
      const data: InitialPageAPIResponse[] = [mockPageTypesQuery];

      // Act
      const result = createInitialPageState(data);

      // Assert
      expect(HandlerModule.createOptionsFromAPI).toHaveBeenCalledWith(
        mockPageTypesQuery.data.pageTypes.edges,
      );
      expect(result.pageTypes).toHaveLength(2);
    });

    it("should create initial page state with default values", () => {
      // Arrange
      const data: InitialPageAPIResponse[] = [];

      // Act
      const result = createInitialPageState(data);

      // Assert
      expect(result.pageTypes).toEqual([]);
    });

    it("should handle null pageTypes data", () => {
      // Arrange
      const nullQuery: ApolloQueryResult<any> = {
        data: { pageTypes: null },
        loading: false,
        networkStatus: 7,
      };
      const data: InitialPageAPIResponse[] = [nullQuery];

      // Act
      const result = createInitialPageState(data);

      // Assert
      expect(result.pageTypes).toEqual([]);
    });
  });

  describe("createInitialCollectionState", () => {
    const mockChannelQuery: ApolloQueryResult<any> = {
      data: {
        channels: [
          { id: "ch1", name: "US Channel", slug: "us-channel" },
          { id: "ch2", name: "EU Channel", slug: "eu-channel" },
          { id: "ch3", name: "UK Channel", slug: "uk-channel" },
        ],
      },
      loading: false,
      networkStatus: 7,
    };

    it("should create initial collection state with filtered channels", () => {
      // Arrange
      const data: InitialCollectionAPIResponse[] = [mockChannelQuery];
      const channels = ["us-channel", "eu-channel"];

      // Act
      const result = createInitialCollectionState(data, channels);

      // Assert
      expect(result.channel).toEqual([
        { label: "US Channel", value: "ch1", slug: "us-channel" },
        { label: "EU Channel", value: "ch2", slug: "eu-channel" },
      ]);
      expect(result.channel).toHaveLength(2);
    });

    it("should create initial collection state with default values", () => {
      // Arrange
      const data: InitialCollectionAPIResponse[] = [];

      // Act
      const result = createInitialCollectionState(data, []);

      // Assert
      expect(result.channel).toEqual([]);
      expect(result.published).toHaveLength(2);
      expect(result.metadata).toEqual([]);
    });

    it("should handle null channels data", () => {
      // Arrange
      const nullQuery: ApolloQueryResult<any> = {
        data: { channels: null },
        loading: false,
        networkStatus: 7,
      };
      const data: InitialCollectionAPIResponse[] = [nullQuery];

      // Act
      const result = createInitialCollectionState(data, ["us-channel"]);

      // Assert
      expect(result.channel).toEqual([]);
    });
  });

  describe("createInitialAttributeState", () => {
    const mockChannelsQuery: ApolloQueryResult<any> = {
      data: {
        channels: [
          { id: "ch1", name: "US Channel", slug: "us-channel" },
          { id: "ch2", name: "EU Channel", slug: "eu-channel" },
        ],
      },
      loading: false,
      networkStatus: 7,
    };

    it("should create initial attribute state with channels", () => {
      // Arrange
      const data: InitialAttributesAPIResponse[] = [mockChannelsQuery];

      // Act
      const result = createInitialAttributeState(data);

      // Assert
      expect(result.channels).toEqual([
        { label: "US Channel", value: "ch1", slug: "us-channel" },
        { label: "EU Channel", value: "ch2", slug: "eu-channel" },
      ]);
    });

    it("should create initial attribute state with default values", () => {
      // Arrange
      const data: InitialAttributesAPIResponse[] = [];

      // Act
      const result = createInitialAttributeState(data);

      // Assert
      expect(result.channels).toEqual([]);
      expect(result.attributeTypes).toEqual([]);
      expect(result.filterableInStorefront).toHaveLength(2);
      expect(result.isVariantOnly).toHaveLength(2);
      expect(result.valueRequired).toHaveLength(2);
      expect(result.visibleInStorefront).toHaveLength(2);
    });

    it("should handle null channels data", () => {
      // Arrange
      const nullQuery: ApolloQueryResult<any> = {
        data: { channels: null },
        loading: false,
        networkStatus: 7,
      };
      const data: InitialAttributesAPIResponse[] = [nullQuery];

      // Act
      const result = createInitialAttributeState(data);

      // Assert
      expect(result.channels).toEqual([]);
    });
  });
});