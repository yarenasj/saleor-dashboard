import {
  createInitialAttributeState,
  createInitialCollectionState,
  createInitialOrderState,
  createInitialPageState,
  createInitialProductStateFromData,
  createInitialVoucherState,
  mergeInitialProductsStateReferenceAttributes,
} from "./helpers";

describe("ConditionalFilter/API/initialState/helpers", () => {
  describe("createInitialProductStateFromData", () => {
    it("should create initial state with default values for empty data", () => {
      const result = createInitialProductStateFromData([], []);

      expect(result).toEqual({
        channel: [],
        collection: [],
        category: [],
        productType: [],
        isAvailable: expect.any(Array),
        isPublished: expect.any(Array),
        isVisibleInListing: expect.any(Array),
        hasCategory: expect.any(Array),
        giftCard: expect.any(Array),
        attribute: {},
      });
    });

    it("should process channel data and filter by provided channels", () => {
      const data = [
        {
          data: {
            channels: [
              { id: "1", name: "Channel 1", slug: "channel-1" },
              { id: "2", name: "Channel 2", slug: "channel-2" },
              { id: "3", name: "Channel 3", slug: "channel-3" },
            ],
          },
        },
      ] as any;

      const result = createInitialProductStateFromData(data, ["channel-1", "channel-3"]);

      expect(result.channel).toHaveLength(2);
      expect(result.channel[0]).toEqual({ label: "Channel 1", value: "1", slug: "channel-1" });
      expect(result.channel[1]).toEqual({ label: "Channel 3", value: "3", slug: "channel-3" });
    });

    it("should process collection data", () => {
      const data = [
        {
          data: {
            collections: {
              edges: [
                { node: { id: "col1", name: "Collection 1", slug: "collection-1" } },
                { node: { id: "col2", name: "Collection 2", slug: "collection-2" } },
              ],
            },
          },
        },
      ] as any;

      const result = createInitialProductStateFromData(data, []);

      expect(result.collection).toHaveLength(2);
      expect(result.collection[0]).toEqual({
        label: "Collection 1",
        value: "col1",
        slug: "collection-1",
      });
    });

    it("should process category data", () => {
      const data = [
        {
          data: {
            categories: {
              edges: [
                { node: { id: "cat1", name: "Category 1", slug: "category-1" } },
                { node: { id: "cat2", name: "Category 2", slug: "category-2" } },
              ],
            },
          },
        },
      ] as any;

      const result = createInitialProductStateFromData(data, []);

      expect(result.category).toHaveLength(2);
      expect(result.category[0]).toEqual({ label: "Category 1", value: "cat1", slug: "category-1" });
    });

    it("should process product type data", () => {
      const data = [
        {
          data: {
            productTypes: {
              edges: [
                { node: { id: "pt1", name: "Product Type 1", slug: "product-type-1" } },
              ],
            },
          },
        },
      ] as any;

      const result = createInitialProductStateFromData(data, []);

      expect(result.productType).toHaveLength(1);
      expect(result.productType[0]).toEqual({
        label: "Product Type 1",
        value: "pt1",
        slug: "product-type-1",
      });
    });

    it("should process attribute data with choices", () => {
      const data = [
        {
          data: {
            attributes: {
              edges: [
                {
                  node: {
                    id: "attr1",
                    name: "Color",
                    slug: "color",
                    inputType: "DROPDOWN",
                    entityType: "PRODUCT",
                    choices: {
                      edges: [
                        { node: { id: "c1", name: "Red", slug: "red" } },
                        { node: { id: "c2", name: "Blue", slug: "blue" } },
                      ],
                    },
                  },
                },
              ],
            },
          },
        },
      ] as any;

      const result = createInitialProductStateFromData(data, []);

      expect(result.attribute).toHaveProperty("color");
      expect(result.attribute.color).toEqual({
        choices: expect.any(Array),
        slug: "color",
        value: "attr1",
        label: "Color",
        inputType: "DROPDOWN",
        entityType: "PRODUCT",
      });
      expect(result.attribute.color.choices).toHaveLength(2);
    });

    it("should process boolean attribute data", () => {
      const data = [
        {
          data: {
            attributes: {
              edges: [
                {
                  node: {
                    id: "attr1",
                    name: "Is Featured",
                    slug: "is-featured",
                    inputType: "BOOLEAN",
                    entityType: "PRODUCT",
                    choices: { edges: [] },
                  },
                },
              ],
            },
          },
        },
      ] as any;

      const result = createInitialProductStateFromData(data, []);

      expect(result.attribute).toHaveProperty("is-featured");
      expect(result.attribute["is-featured"].inputType).toBe("BOOLEAN");
      expect(result.attribute["is-featured"].choices).toHaveLength(2);
    });

    it("should handle multiple query types in data array", () => {
      const data = [
        {
          data: {
            channels: [{ id: "1", name: "Channel 1", slug: "channel-1" }],
          },
        },
        {
          data: {
            collections: {
              edges: [{ node: { id: "col1", name: "Collection 1", slug: "collection-1" } }],
            },
          },
        },
        {
          data: {
            categories: {
              edges: [{ node: { id: "cat1", name: "Category 1", slug: "category-1" } }],
            },
          },
        },
      ] as any;

      const result = createInitialProductStateFromData(data, ["channel-1"]);

      expect(result.channel).toHaveLength(1);
      expect(result.collection).toHaveLength(1);
      expect(result.category).toHaveLength(1);
    });

    it("should skip attributes without slug or inputType", () => {
      const data = [
        {
          data: {
            attributes: {
              edges: [
                {
                  node: {
                    id: "attr1",
                    name: "Invalid Attribute",
                    slug: null,
                    inputType: "DROPDOWN",
                    choices: { edges: [] },
                  },
                },
                {
                  node: {
                    id: "attr2",
                    name: "Another Invalid",
                    slug: "valid-slug",
                    inputType: null,
                    choices: { edges: [] },
                  },
                },
              ],
            },
          },
        },
      ] as any;

      const result = createInitialProductStateFromData(data, []);

      expect(Object.keys(result.attribute)).toHaveLength(0);
    });
  });

  describe("mergeInitialProductsStateReferenceAttributes", () => {
    it("should merge reference attribute choices into initial state", () => {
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
          color: {
            choices: [],
            slug: "color",
            value: "attr1",
            label: "Color",
            inputType: "DROPDOWN" as any,
            entityType: "PRODUCT" as any,
          },
        },
      };

      const referenceChoices = [
        {
          slug: "color",
          itemOptions: [
            { label: "Red", value: "red-id", slug: "red" },
            { label: "Blue", value: "blue-id", slug: "blue" },
          ],
        },
      ];

      const result = mergeInitialProductsStateReferenceAttributes(initialState, referenceChoices);

      expect(result.attribute.color.choices).toHaveLength(2);
      expect(result.attribute.color.choices[0]).toEqual({
        label: "Red",
        value: "red-id",
        slug: "red",
      });
    });

    it("should skip reference choices for non-existent attributes", () => {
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

      const referenceChoices = [
        {
          slug: "non-existent",
          itemOptions: [{ label: "Option", value: "opt-id", slug: "option" }],
        },
      ];

      const result = mergeInitialProductsStateReferenceAttributes(initialState, referenceChoices);

      expect(result.attribute).toEqual({});
    });

    it("should handle empty reference choices array", () => {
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
          color: {
            choices: [{ label: "Original", value: "orig", slug: "original" }],
            slug: "color",
            value: "attr1",
            label: "Color",
            inputType: "DROPDOWN" as any,
            entityType: "PRODUCT" as any,
          },
        },
      };

      const result = mergeInitialProductsStateReferenceAttributes(initialState, []);

      expect(result.attribute.color.choices).toHaveLength(1);
      expect(result.attribute.color.choices[0].label).toBe("Original");
    });
  });

  describe("createInitialOrderState", () => {
    it("should create initial order state with default values for empty data", () => {
      const result = createInitialOrderState([]);

      expect(result).toEqual({
        channels: [],
        paymentStatus: [],
        status: [],
        authorizeStatus: [],
        chargeStatus: [],
        isClickAndCollect: expect.any(Array),
        isPreorder: expect.any(Array),
        giftCardBought: expect.any(Array),
        giftCardUsed: expect.any(Array),
        ids: [],
        created: "",
        updatedAt: "",
      });
    });

    it("should process channels data", () => {
      const data = [
        {
          data: {
            channels: [
              { id: "1", name: "Channel 1", slug: "channel-1" },
              { id: "2", name: "Channel 2", slug: "channel-2" },
            ],
          },
        },
      ] as any;

      const result = createInitialOrderState(data);

      expect(result.channels).toHaveLength(2);
      expect(result.channels[0]).toEqual({ label: "Channel 1", value: "1", slug: "channel-1" });
      expect(result.channels[1]).toEqual({ label: "Channel 2", value: "2", slug: "channel-2" });
    });

    it("should handle null or undefined channels", () => {
      const data = [
        {
          data: {
            channels: null,
          },
        },
      ] as any;

      const result = createInitialOrderState(data);

      expect(result.channels).toEqual([]);
    });
  });

  describe("createInitialVoucherState", () => {
    it("should create initial voucher state with default values for empty data", () => {
      const result = createInitialVoucherState([]);

      expect(result).toEqual({
        channels: [],
        discountType: [],
        voucherStatus: [],
      });
    });

    it("should process channels data", () => {
      const data = [
        {
          data: {
            channels: [
              { id: "1", name: "Channel 1", slug: "channel-1" },
              { id: "2", name: "Channel 2", slug: "channel-2" },
            ],
          },
        },
      ] as any;

      const result = createInitialVoucherState(data);

      expect(result.channels).toHaveLength(2);
      expect(result.channels[0]).toEqual({ label: "Channel 1", value: "1", slug: "channel-1" });
    });

    it("should handle null or undefined channels", () => {
      const data = [
        {
          data: {
            channels: null,
          },
        },
      ] as any;

      const result = createInitialVoucherState(data);

      expect(result.channels).toEqual([]);
    });
  });

  describe("createInitialPageState", () => {
    it("should create initial page state with default values for empty data", () => {
      const result = createInitialPageState([]);

      expect(result).toEqual({
        pageTypes: [],
      });
    });

    it("should process page types data", () => {
      const data = [
        {
          data: {
            pageTypes: {
              edges: [
                { node: { id: "pt1", name: "Page Type 1", slug: "page-type-1" } },
                { node: { id: "pt2", name: "Page Type 2", slug: "page-type-2" } },
              ],
            },
          },
        },
      ] as any;

      const result = createInitialPageState(data);

      expect(result.pageTypes).toHaveLength(2);
      expect(result.pageTypes[0]).toEqual({
        label: "Page Type 1",
        value: "pt1",
        slug: "page-type-1",
      });
    });

    it("should handle empty page types edges", () => {
      const data = [
        {
          data: {
            pageTypes: {
              edges: [],
            },
          },
        },
      ] as any;

      const result = createInitialPageState(data);

      expect(result.pageTypes).toEqual([]);
    });
  });

  describe("createInitialCollectionState", () => {
    it("should create initial collection state with default values for empty data", () => {
      const result = createInitialCollectionState([], []);

      expect(result).toEqual({
        channel: [],
        published: expect.any(Array),
        metadata: [],
      });
    });

    it("should process channel data and filter by provided channels", () => {
      const data = [
        {
          data: {
            channels: [
              { id: "1", name: "Channel 1", slug: "channel-1" },
              { id: "2", name: "Channel 2", slug: "channel-2" },
              { id: "3", name: "Channel 3", slug: "channel-3" },
            ],
          },
        },
      ] as any;

      const result = createInitialCollectionState(data, ["channel-1", "channel-3"]);

      expect(result.channel).toHaveLength(2);
      expect(result.channel[0]).toEqual({ label: "Channel 1", value: "1", slug: "channel-1" });
      expect(result.channel[1]).toEqual({ label: "Channel 3", value: "3", slug: "channel-3" });
    });

    it("should return empty channels when no channels match filter", () => {
      const data = [
        {
          data: {
            channels: [
              { id: "1", name: "Channel 1", slug: "channel-1" },
              { id: "2", name: "Channel 2", slug: "channel-2" },
            ],
          },
        },
      ] as any;

      const result = createInitialCollectionState(data, ["non-existent"]);

      expect(result.channel).toEqual([]);
    });

    it("should handle null or undefined channels", () => {
      const data = [
        {
          data: {
            channels: null,
          },
        },
      ] as any;

      const result = createInitialCollectionState(data, ["channel-1"]);

      expect(result.channel).toEqual([]);
    });
  });

  describe("createInitialAttributeState", () => {
    it("should create initial attribute state with default values for empty data", () => {
      const result = createInitialAttributeState([]);

      expect(result).toEqual({
        channels: [],
        attributeTypes: [],
        filterableInStorefront: expect.any(Array),
        isVariantOnly: expect.any(Array),
        valueRequired: expect.any(Array),
        visibleInStorefront: expect.any(Array),
      });
    });

    it("should process channels data", () => {
      const data = [
        {
          data: {
            channels: [
              { id: "1", name: "Channel 1", slug: "channel-1" },
              { id: "2", name: "Channel 2", slug: "channel-2" },
            ],
          },
        },
      ] as any;

      const result = createInitialAttributeState(data);

      expect(result.channels).toHaveLength(2);
      expect(result.channels[0]).toEqual({ label: "Channel 1", value: "1", slug: "channel-1" });
      expect(result.channels[1]).toEqual({ label: "Channel 2", value: "2", slug: "channel-2" });
    });

    it("should handle null or undefined channels", () => {
      const data = [
        {
          data: {
            channels: null,
          },
        },
      ] as any;

      const result = createInitialAttributeState(data);

      expect(result.channels).toEqual([]);
    });

    it("should preserve boolean option arrays", () => {
      const result = createInitialAttributeState([]);

      expect(result.filterableInStorefront).toHaveLength(2);
      expect(result.isVariantOnly).toHaveLength(2);
      expect(result.valueRequired).toHaveLength(2);
      expect(result.visibleInStorefront).toHaveLength(2);
    });
  });
});
