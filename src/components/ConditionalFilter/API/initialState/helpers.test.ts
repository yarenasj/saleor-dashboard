import { ApolloQueryResult } from "@apollo/client";

import { ItemOption } from "../../FilterElement/ConditionValue";
import {
  createInitialAttributeState,
  createInitialCollectionState,
  createInitialOrderState,
  createInitialPageState,
  createInitialProductStateFromData,
  createInitialVoucherState,
  mergeInitialProductsStateReferenceAttributes,
} from "./helpers";

jest.mock("../../constants", () => ({
  createBooleanOptions: jest.fn(() => [
    { label: "Yes", value: "true", slug: "true" },
    { label: "No", value: "false", slug: "false" },
  ]),
}));

jest.mock("../Handler", () => ({
  createOptionsFromAPI: (edges: any[]) =>
    edges.map(edge => ({
      label: edge.node.name,
      value: edge.node.id,
      slug: edge.node.slug,
    })),
}));

describe("helpers initialState", () => {
  it("createInitialProductStateFromData builds product state from mixed queries", () => {
    const channelQuery = {
      data: {
        channels: [
          { id: "1", name: "Channel A", slug: "channel-a" },
          { id: "2", name: "Channel B", slug: "channel-b" },
        ],
      },
    } as ApolloQueryResult<any>;

    const collectionsQuery = {
      data: {
        collections: {
          edges: [
            { node: { id: "c1", name: "Col 1", slug: "col-1" } },
          ],
        },
      },
    } as ApolloQueryResult<any>;

    const categoriesQuery = {
      data: {
        categories: {
          edges: [
            { node: { id: "cat1", name: "Cat 1", slug: "cat-1" } },
          ],
        },
      },
    } as ApolloQueryResult<any>;

    const productTypesQuery = {
      data: {
        productTypes: {
          edges: [
            { node: { id: "pt1", name: "PT 1", slug: "pt-1" } },
          ],
        },
      },
    } as ApolloQueryResult<any>;

    const attributesQuery = {
      data: {
        attributes: {
          edges: [
            {
              node: {
                id: "attr1",
                name: "Attr",
                slug: "attr",
                inputType: "DROPDOWN",
                choices: {
                  edges: [
                    { node: { id: "v1", name: "V1", slug: "v1" } },
                  ],
                },
              },
            },
          ],
        },
      },
    } as ApolloQueryResult<any>;

    const result = createInitialProductStateFromData(
      [channelQuery, collectionsQuery, categoriesQuery, productTypesQuery, attributesQuery],
      ["channel-a"],
    );

    expect(result.channel).toEqual([
      { label: "Channel A", value: "1", slug: "channel-a" },
    ]);
    expect(result.collection[0]).toEqual({
      label: "Col 1",
      value: "c1",
      slug: "col-1",
    });
    expect(result.category[0]).toEqual({
      label: "Cat 1",
      value: "cat1",
      slug: "cat-1",
    });
    expect(result.productType[0]).toEqual({
      label: "PT 1",
      value: "pt1",
      slug: "pt-1",
    });
    expect(result.attribute["attr"]).toBeDefined();
    expect(result.attribute["attr"].choices[0]).toEqual({
      label: "V1",
      value: "v1",
      slug: "v1",
    });
  });

  it("mergeInitialProductsStateReferenceAttributes overrides choices for existing attributes", () => {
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
        ref: {
          choices: [],
          slug: "ref",
          value: "ref-id",
          label: "Ref",
          inputType: "REFERENCE",
        },
      },
    } as any;

    const refChoices: { slug: string; itemOptions: ItemOption[] }[] = [
      {
        slug: "ref",
        itemOptions: [
          { label: "P1", value: "p1", slug: "p1" } as ItemOption,
        ],
      },
    ];

    const result = mergeInitialProductsStateReferenceAttributes(initialState, refChoices);

    expect(result.attribute.ref.choices).toEqual([
      { label: "P1", value: "p1", slug: "p1" },
    ]);
  });

  it("createInitialOrderState maps channels and keeps boolean defaults", () => {
    const query = {
      data: {
        channels: [
          { id: "1", name: "Channel A", slug: "channel-a" },
        ],
      },
    } as ApolloQueryResult<any>;

    const result = createInitialOrderState([query as any]);

    expect(result.channels).toEqual([
      { label: "Channel A", value: "1", slug: "channel-a" },
    ]);
    expect(Array.isArray(result.isClickAndCollect)).toBe(true);
    expect(Array.isArray(result.isPreorder)).toBe(true);
  });

  it("createInitialVoucherState maps channels", () => {
    const query = {
      data: {
        channels: [
          { id: "1", name: "Channel A", slug: "channel-a" },
        ],
      },
    } as ApolloQueryResult<any>;

    const result = createInitialVoucherState([query as any]);

    expect(result.channels).toEqual([
      { label: "Channel A", value: "1", slug: "channel-a" },
    ]);
    expect(result.discountType).toEqual([]);
    expect(result.voucherStatus).toEqual([]);
  });

  it("createInitialPageState maps pageTypes using createOptionsFromAPI", () => {
    const query = {
      data: {
        pageTypes: {
          edges: [
            { node: { id: "pt1", name: "Page Type", slug: "page-type" } },
          ],
        },
      },
    } as ApolloQueryResult<any>;

    const result = createInitialPageState([query as any]);

    expect(result.pageTypes).toEqual([
      { label: "Page Type", value: "pt1", slug: "page-type" },
    ]);
  });

  it("createInitialCollectionState maps channel filtered by slug and sets booleans", () => {
    const query = {
      data: {
        channels: [
          { id: "1", name: "Channel A", slug: "channel-a" },
          { id: "2", name: "Channel B", slug: "channel-b" },
        ],
      },
    } as ApolloQueryResult<any>;

    const result = createInitialCollectionState([query as any], ["channel-b"]);

    expect(result.channel).toEqual([
      { label: "Channel B", value: "2", slug: "channel-b" },
    ]);
    expect(Array.isArray(result.published)).toBe(true);
    expect(result.metadata).toEqual([]);
  });

  it("createInitialAttributeState maps channels and boolean flags", () => {
    const query = {
      data: {
        channels: [
          { id: "1", name: "Channel A", slug: "channel-a" },
        ],
      },
    } as ApolloQueryResult<any>;

    const result = createInitialAttributeState([query as any]);

    expect(result.channels).toEqual([
      { label: "Channel A", value: "1", slug: "channel-a" },
    ]);
    expect(Array.isArray(result.filterableInStorefront)).toBe(true);
    expect(Array.isArray(result.isVariantOnly)).toBe(true);
    expect(Array.isArray(result.valueRequired)).toBe(true);
    expect(Array.isArray(result.visibleInStorefront)).toBe(true);
  });
});
