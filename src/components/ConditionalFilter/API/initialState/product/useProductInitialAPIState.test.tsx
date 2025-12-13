import { ApolloClient } from "@apollo/client";
import {
  _GetChannelOperandsDocument,
  _SearchAttributeOperandsDocument,
  _SearchCategoriesOperandsDocument,
  _SearchCollectionsOperandsDocument,
  _SearchPageOperandsDocument,
  _SearchProductOperandsDocument,
  _SearchProductTypesOperandsDocument,
  _SearchProductVariantOperandsDocument,
  AttributeEntityTypeEnum,
} from "@dashboard/graphql";
import { waitFor } from "@testing-library/react";
import { renderHook } from "@testing-library/react-hooks";

import { FetchingParams } from "../../../ValueProvider/TokenArray/fetchingParams";
import * as HandlerModule from "../../Handler";
import * as HelpersModule from "../helpers";
import { InitialProductStateResponse } from "./InitialProductStateResponse";
import { useProductInitialAPIState } from "./useProductInitialAPIState";

jest.mock("@apollo/client", () => ({
  useApolloClient: jest.fn(),
  gql: jest.fn(x => x),
  ApolloClient: jest.fn(),
  InMemoryCache: jest.fn(),
}));


jest.mock("../../Handler", () => ({
  createOptionsFromAPI: jest.fn(),
  createAttributeProductVariantOptionsFromAPI: jest.fn(),
}));

jest.mock("../helpers", () => ({
  createInitialProductStateFromData: jest.fn(),
  mergeInitialProductsStateReferenceAttributes: jest.fn(),
}));

describe("useProductInitialAPIState", () => {
  const mockQuery = jest.fn();
  const mockClient = {
    query: mockQuery,
  } as unknown as ApolloClient<any>;
  const mockUseApolloClient = jest.requireMock("@apollo/client").useApolloClient;

  // Mock data
  const mockChannelData = {
    data: {
      channels: [
        { id: "ch1", name: "Channel 1", slug: "channel-1" },
        { id: "ch2", name: "Channel 2", slug: "channel-2" },
      ],
    },
  };
  const mockCollectionData = {
    data: {
      collections: {
        edges: [
          { node: { id: "col1", name: "Collection 1", slug: "collection-1" } },
          { node: { id: "col2", name: "Collection 2", slug: "collection-2" } },
        ],
      },
    },
  };
  const mockCategoryData = {
    data: {
      categories: {
        edges: [
          { node: { id: "cat1", name: "Category 1", slug: "category-1" } },
          { node: { id: "cat2", name: "Category 2", slug: "category-2" } },
        ],
      },
    },
  };
  const mockProductTypeData = {
    data: {
      productTypes: {
        edges: [
          { node: { id: "pt1", name: "Product Type 1", slug: "product-type-1" } },
          { node: { id: "pt2", name: "Product Type 2", slug: "product-type-2" } },
        ],
      },
    },
  };
  const mockAttributeData = {
    data: {
      attributes: {
        edges: [
          {
            node: {
              id: "attr1",
              name: "Color",
              slug: "color",
              inputType: "DROPDOWN",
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
  };
  const mockPageData = {
    data: {
      pages: {
        edges: [
          { node: { id: "page1", title: "Page 1", slug: "page-1" } },
          { node: { id: "page2", title: "Page 2", slug: "page-2" } },
        ],
      },
    },
  };
  const mockProductData = {
    data: {
      products: {
        edges: [
          { node: { id: "prod1", name: "Product 1", slug: "product-1" } },
          { node: { id: "prod2", name: "Product 2", slug: "product-2" } },
        ],
      },
    },
  };
  const mockProductVariantData = {
    data: {
      productVariants: {
        edges: [
          { node: { id: "var1", name: "Variant 1", sku: "SKU1" } },
          { node: { id: "var2", name: "Variant 2", sku: "SKU2" } },
        ],
      },
    },
  };
  const mockInitialState = {
    category: [{ label: "Category 1", value: "cat1", slug: "category-1" }],
    attribute: {
      color: {
        choices: [{ label: "Red", value: "red", slug: "red" }],
        inputType: "DROPDOWN" as const,
        label: "Color",
        slug: "color",
        value: "color",
      },
      brand: {
        choices: [],
        inputType: "REFERENCE" as const,
        label: "Brand",
        slug: "brand",
        value: "brand",
        entityType: AttributeEntityTypeEnum.PRODUCT,
      },
      page: {
        choices: [],
        inputType: "REFERENCE" as const,
        label: "Page",
        slug: "page",
        value: "page",
        entityType: AttributeEntityTypeEnum.PAGE,
      },
      variant: {
        choices: [],
        inputType: "REFERENCE" as const,
        label: "Variant",
        slug: "variant",
        value: "variant",
        entityType: AttributeEntityTypeEnum.PRODUCT_VARIANT,
      },
    },
    channel: [{ label: "Channel 1", value: "ch1", slug: "channel-1" }],
    collection: [{ label: "Collection 1", value: "col1", slug: "collection-1" }],
    productType: [{ label: "Product Type 1", value: "pt1", slug: "product-type-1" }],
    isAvailable: [],
    isPublished: [],
    isVisibleInListing: [],
    hasCategory: [],
    giftCard: [],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseApolloClient.mockReturnValue(mockClient);
    mockQuery.mockResolvedValue({});

    (HandlerModule.createOptionsFromAPI as jest.Mock).mockReturnValue([
      { label: "Option 1", value: "opt1", slug: "option-1" },
    ]);
    (HandlerModule.createAttributeProductVariantOptionsFromAPI as jest.Mock).mockReturnValue([
      { label: "Variant 1", value: "var1", slug: "variant-1" },
    ]);
    (HelpersModule.createInitialProductStateFromData as jest.Mock).mockReturnValue(mockInitialState);
    (HelpersModule.mergeInitialProductsStateReferenceAttributes as jest.Mock).mockImplementation(
      (state, _choices) => state,
    );
  });

  describe("Initial state", () => {
    it("should initialize with empty data and loading true", () => {
      // Arrange & Act
      const { result } = renderHook(() => useProductInitialAPIState());

      // Assert
      expect(result.current.data).toBeInstanceOf(InitialProductStateResponse);
      expect(result.current.loading).toBe(true);
      expect(result.current.fetchQueries).toBeInstanceOf(Function);
    });

    it("should have empty initial state for all fields", () => {
      // Arrange & Act
      const { result } = renderHook(() => useProductInitialAPIState());

      // Assert
      expect(result.current.data.category).toEqual([]);
      expect(result.current.data.attribute).toEqual({});
      expect(result.current.data.channel).toEqual([]);
      expect(result.current.data.collection).toEqual([]);
      expect(result.current.data.productType).toEqual([]);
      expect(result.current.data.isAvailable).toEqual([]);
      expect(result.current.data.isPublished).toEqual([]);
      expect(result.current.data.isVisibleInListing).toEqual([]);
      expect(result.current.data.hasCategory).toEqual([]);
      expect(result.current.data.giftCard).toEqual([]);
    });
  });

  describe("fetchQueries - Single entity type", () => {
    it("should fetch channel data when channel params provided", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: ["channel-1"],
        attribute: {},
        attributeReference: {},
      };

      mockQuery.mockResolvedValueOnce(mockChannelData);
      (HelpersModule.createInitialProductStateFromData as jest.Mock).mockReturnValue(
        mockInitialState,
      );

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
        expect(mockQuery).toHaveBeenCalledWith({
          query: _GetChannelOperandsDocument,
        });
        expect(result.current.loading).toBe(false);
      });
    });

    it("should fetch collection data when collection params provided", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: ["collection-1", "collection-2"],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      };

      mockQuery.mockResolvedValueOnce(mockCollectionData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchCollectionsOperandsDocument,
          variables: {
            collectionsSlugs: ["collection-1", "collection-2"],
            first: 2,
          },
        });
        expect(result.current.loading).toBe(false);
      });
    });

    it("should fetch category data when category params provided", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: ["category-1"],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      };

      mockQuery.mockResolvedValueOnce(mockCategoryData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchCategoriesOperandsDocument,
          variables: {
            categoriesSlugs: ["category-1"],
            first: 1,
          },
        });
        expect(result.current.loading).toBe(false);
      });
    });

    it("should fetch productType data when productType params provided", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: ["product-type-1"],
        channel: [],
        attribute: {},
        attributeReference: {},
      };

      mockQuery.mockResolvedValueOnce(mockProductTypeData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchProductTypesOperandsDocument,
          variables: {
            productTypesSlugs: ["product-type-1"],
            first: 1,
          },
        });
        expect(result.current.loading).toBe(false);
      });
    });

    it("should fetch attribute data when attribute params provided", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {
          color: ["red", "blue"],
        },
        attributeReference: {},
      };

      mockQuery.mockResolvedValueOnce(mockAttributeData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchAttributeOperandsDocument,
          variables: {
            attributesSlugs: ["color"],
            choicesIds: ["red", "blue"],
            first: 1,
          },
        });
        expect(result.current.loading).toBe(false);
      });
    });
  });

  describe("fetchQueries - Multiple entity types", () => {
    it("should fetch multiple queries when multiple params provided", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: ["category-1"],
        collection: ["collection-1"],
        productType: ["product-type-1"],
        channel: ["channel-1"],
        attribute: {},
        attributeReference: {},
      };

      mockQuery
        .mockResolvedValueOnce(mockChannelData)
        .mockResolvedValueOnce(mockCollectionData)
        .mockResolvedValueOnce(mockCategoryData)
        .mockResolvedValueOnce(mockProductTypeData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(4);
        expect(mockQuery).toHaveBeenCalledWith({
          query: _GetChannelOperandsDocument,
        });
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchCollectionsOperandsDocument,
          variables: { collectionsSlugs: ["collection-1"], first: 1 },
        });
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchCategoriesOperandsDocument,
          variables: { categoriesSlugs: ["category-1"], first: 1 },
        });
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchProductTypesOperandsDocument,
          variables: { productTypesSlugs: ["product-type-1"], first: 1 },
        });
        expect(result.current.loading).toBe(false);
      });
    });

    it("should fetch all query types including attributes", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: ["cat1"],
        collection: ["col1"],
        productType: ["pt1"],
        channel: ["ch1"],
        attribute: { color: ["red"] },
        attributeReference: {},
      };

      mockQuery
        .mockResolvedValueOnce(mockChannelData)
        .mockResolvedValueOnce(mockCollectionData)
        .mockResolvedValueOnce(mockCategoryData)
        .mockResolvedValueOnce(mockProductTypeData)
        .mockResolvedValueOnce(mockAttributeData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(5);
        expect(HelpersModule.createInitialProductStateFromData).toHaveBeenCalledWith(
          expect.any(Array),
          ["ch1"],
        );
        expect(result.current.loading).toBe(false);
      });
    });
  });

  describe("fetchQueries - Attributes", () => {
    it("should fetch attributes with both regular and reference attribute slugs", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: { color: ["red"] },
        attributeReference: { brand: ["brand-1"] },
      };

      mockQuery.mockResolvedValueOnce(mockAttributeData).mockResolvedValueOnce(mockProductData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchAttributeOperandsDocument,
          variables: {
            attributesSlugs: ["color", "brand"],
            choicesIds: ["red"],
            first: 2,
          },
        });
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchProductOperandsDocument,
          variables: {
            first: 1,
            productSlugs: ["brand-1"],
          },
        });
        expect(result.current.loading).toBe(false);
      });
    });

    it("should filter out falsy values from regular attribute choices", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {
          color: ["red", null as any, undefined as any, "", "blue"],
        },
        attributeReference: {},
      };

      mockQuery.mockResolvedValueOnce(mockAttributeData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchAttributeOperandsDocument,
          variables: {
            attributesSlugs: ["color"],
            choicesIds: ["red", "blue"],
            first: 1,
          },
        });
      });
    });

    it("should not fetch attributes when no attribute params provided", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      };

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).not.toHaveBeenCalledWith(
          expect.objectContaining({
            query: _SearchAttributeOperandsDocument,
          }),
        );
        expect(result.current.loading).toBe(false);
      });
    });
  });

  describe("fetchQueries - Reference attributes", () => {
    it("should fetch PAGE reference attribute choices", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {
          page: ["page-1", "page-2"],
        },
      };

      mockQuery.mockResolvedValueOnce(mockAttributeData).mockResolvedValueOnce(mockPageData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchPageOperandsDocument,
          variables: {
            first: 2,
            pageSlugs: ["page-1", "page-2"],
          },
        });
        expect(HandlerModule.createOptionsFromAPI).toHaveBeenCalledWith(
          mockPageData.data.pages.edges,
        );
        expect(HelpersModule.mergeInitialProductsStateReferenceAttributes).toHaveBeenCalled();
        expect(result.current.loading).toBe(false);
      });
    });

    it("should fetch PRODUCT reference attribute choices", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {
          brand: ["brand-1"],
        },
      };

      mockQuery.mockResolvedValueOnce(mockAttributeData).mockResolvedValueOnce(mockProductData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchProductOperandsDocument,
          variables: {
            first: 1,
            productSlugs: ["brand-1"],
          },
        });
        expect(HandlerModule.createOptionsFromAPI).toHaveBeenCalledWith(
          mockProductData.data.products.edges,
        );
        expect(HelpersModule.mergeInitialProductsStateReferenceAttributes).toHaveBeenCalled();
        expect(result.current.loading).toBe(false);
      });
    });

    it("should fetch PRODUCT_VARIANT reference attribute choices", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {
          variant: ["var-1", "var-2"],
        },
      };

      mockQuery
        .mockResolvedValueOnce(mockAttributeData)
        .mockResolvedValueOnce(mockProductVariantData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith({
          query: _SearchProductVariantOperandsDocument,
          variables: {
            first: 2,
            ids: ["var-1", "var-2"],
          },
        });
        expect(HandlerModule.createAttributeProductVariantOptionsFromAPI).toHaveBeenCalledWith(
          mockProductVariantData.data.productVariants.edges,
        );
        expect(HelpersModule.mergeInitialProductsStateReferenceAttributes).toHaveBeenCalled();
        expect(result.current.loading).toBe(false);
      });
    });

    it("should fetch multiple reference attributes of different types", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {
          page: ["page-1"],
          brand: ["brand-1"],
          variant: ["var-1"],
        },
      };

      mockQuery
        .mockResolvedValueOnce(mockAttributeData)
        .mockResolvedValueOnce(mockPageData)
        .mockResolvedValueOnce(mockProductData)
        .mockResolvedValueOnce(mockProductVariantData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({ query: _SearchPageOperandsDocument }),
        );
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({ query: _SearchProductOperandsDocument }),
        );
        expect(mockQuery).toHaveBeenCalledWith(
          expect.objectContaining({ query: _SearchProductVariantOperandsDocument }),
        );
        expect(HelpersModule.mergeInitialProductsStateReferenceAttributes).toHaveBeenCalled();
        expect(result.current.loading).toBe(false);
      });
    });

    it("should skip reference attribute fetch when attribute definition not found", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {
          nonExistent: ["value-1"],
        },
      };
      const stateWithoutAttribute = {
        ...mockInitialState,
        attribute: {},
      };

      mockQuery.mockResolvedValueOnce(mockAttributeData);
      (HelpersModule.createInitialProductStateFromData as jest.Mock).mockReturnValue(
        stateWithoutAttribute,
      );

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
        expect(HelpersModule.mergeInitialProductsStateReferenceAttributes).not.toHaveBeenCalled();
        expect(result.current.loading).toBe(false);
      });
    });

    it("should not fetch reference choices when no reference attributes provided", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      };

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(HelpersModule.mergeInitialProductsStateReferenceAttributes).not.toHaveBeenCalled();
        expect(result.current.loading).toBe(false);
      });
    });
  });

  describe("fetchQueries - State updates", () => {
    it("should update data state with fetched results", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: ["cat1"],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      };

      mockQuery.mockResolvedValueOnce(mockCategoryData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(result.current.data).toBeInstanceOf(InitialProductStateResponse);
        expect(result.current.data.category).toEqual(mockInitialState.category);
        expect(result.current.loading).toBe(false);
      });
    });

    it("should set loading to false after fetch completes", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      };

      // Act
      expect(result.current.loading).toBe(true);

      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(result.current.loading).toBe(false);
      });
    });

    it("should call createInitialProductStateFromData with correct arguments", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: ["cat1"],
        collection: [],
        productType: [],
        channel: ["ch1"],
        attribute: {},
        attributeReference: {},
      };

      mockQuery.mockResolvedValueOnce(mockChannelData).mockResolvedValueOnce(mockCategoryData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(HelpersModule.createInitialProductStateFromData).toHaveBeenCalledWith(
          expect.arrayContaining([mockChannelData, mockCategoryData]),
          ["ch1"],
        );
      });
    });

    it("should create InitialProductStateResponse with all fields from initial state", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      };

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(result.current.data.category).toEqual(mockInitialState.category);
        expect(result.current.data.attribute).toEqual(mockInitialState.attribute);
        expect(result.current.data.channel).toEqual(mockInitialState.channel);
        expect(result.current.data.collection).toEqual(mockInitialState.collection);
        expect(result.current.data.productType).toEqual(mockInitialState.productType);
        expect(result.current.data.isAvailable).toEqual(mockInitialState.isAvailable);
        expect(result.current.data.isPublished).toEqual(mockInitialState.isPublished);
        expect(result.current.data.isVisibleInListing).toEqual(
          mockInitialState.isVisibleInListing,
        );
        expect(result.current.data.hasCategory).toEqual(mockInitialState.hasCategory);
        expect(result.current.data.giftCard).toEqual(mockInitialState.giftCard);
      });
    });
  });

  describe("fetchQueries - Edge cases", () => {
    it("should handle empty params without making any queries", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      };

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).not.toHaveBeenCalled();
        expect(result.current.loading).toBe(false);
      });
    });

    it("should handle query errors gracefully", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: ["cat1"],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      };
      const errorMessage = "Network error";

      mockQuery.mockRejectedValueOnce(new Error(errorMessage));

      // Act & Assert
      await expect(result.current.fetchQueries(fetchParams)).rejects.toThrow(errorMessage);
    });

    it("should handle reference attribute query errors gracefully", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {
          page: ["page-1"],
        },
      };

      mockQuery.mockResolvedValueOnce(mockAttributeData).mockRejectedValueOnce(new Error("Error"));

      // Act & Assert
      await expect(result.current.fetchQueries(fetchParams)).rejects.toThrow("Error");
    });

    it("should handle attribute reference with unknown entity type", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: [],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {
          unknown: ["val1"],
        },
      };
      const stateWithUnknownType = {
        ...mockInitialState,
        attribute: {
          unknown: {
            choices: [],
            inputType: "REFERENCE" as const,
            label: "Unknown",
            slug: "unknown",
            value: "unknown",
            entityType: "UNKNOWN_TYPE" as any,
          },
        },
      };

      mockQuery.mockResolvedValueOnce(mockAttributeData);
      (HelpersModule.createInitialProductStateFromData as jest.Mock).mockReturnValue(
        stateWithUnknownType,
      );

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(1);
        expect(HelpersModule.mergeInitialProductsStateReferenceAttributes).not.toHaveBeenCalled();
        expect(result.current.loading).toBe(false);
      });
    });
  });

  describe("Integration tests", () => {
    it("should complete full flow with all query types and reference attributes", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams: FetchingParams = {
        category: ["cat1"],
        collection: ["col1"],
        productType: ["pt1"],
        channel: ["ch1"],
        attribute: { color: ["red"] },
        attributeReference: { brand: ["brand-1"] },
      };

      mockQuery
        .mockResolvedValueOnce(mockChannelData)
        .mockResolvedValueOnce(mockCollectionData)
        .mockResolvedValueOnce(mockCategoryData)
        .mockResolvedValueOnce(mockProductTypeData)
        .mockResolvedValueOnce(mockAttributeData)
        .mockResolvedValueOnce(mockProductData);

      // Act
      await result.current.fetchQueries(fetchParams);

      // Assert
      await waitFor(() => {
        expect(mockQuery).toHaveBeenCalledTimes(6);
        expect(HelpersModule.createInitialProductStateFromData).toHaveBeenCalled();
        expect(HelpersModule.mergeInitialProductsStateReferenceAttributes).toHaveBeenCalled();
        expect(result.current.data).toBeInstanceOf(InitialProductStateResponse);
        expect(result.current.loading).toBe(false);
      });
    });

    it("should handle multiple sequential fetchQueries calls", async () => {
      // Arrange
      const { result } = renderHook(() => useProductInitialAPIState());
      const fetchParams1: FetchingParams = {
        category: ["cat1"],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      };
      const fetchParams2: FetchingParams = {
        category: ["cat2"],
        collection: [],
        productType: [],
        channel: [],
        attribute: {},
        attributeReference: {},
      };

      mockQuery.mockResolvedValue(mockCategoryData);

      // Act
      await result.current.fetchQueries(fetchParams1);
      await waitFor(() => expect(result.current.loading).toBe(false));

      await result.current.fetchQueries(fetchParams2);
      await waitFor(() => expect(result.current.loading).toBe(false));

      // Assert
      expect(mockQuery).toHaveBeenCalledTimes(2);
      expect(result.current.data).toBeInstanceOf(InitialProductStateResponse);
    });
  });
});