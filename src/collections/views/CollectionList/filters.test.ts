import {
  CollectionFilterKeys,
  CollectionListFilterOpts,
} from "@dashboard/collections/components/CollectionListPage";
import { FilterElement } from "@dashboard/components/Filter";
import { CollectionFilterInput, CollectionPublished } from "@dashboard/graphql";
import { findValueInEnum, maybe } from "@dashboard/misc";
import { Option } from "@saleor/macaw-ui-next";

import {
  getSingleEnumValueQueryParam,
  getSingleValueQueryParam,
} from "../../../utils/filters";
import {
  CollectionListUrlFilters,
  CollectionListUrlFiltersEnum,
} from "../../urls";

// Mock dependencies
jest.mock("@dashboard/misc");
jest.mock("../../../utils/filters", () => ({
  createFilterTabUtils: jest.fn(() => ({
    saveTab: jest.fn(),
    getTab: jest.fn(),
    clearTab: jest.fn(),
  })),
  createFilterUtils: jest.fn(() => ({
    areFiltersApplied: jest.fn(),
    getActiveFilters: jest.fn(),
    getFiltersCurrentTab: jest.fn(),
  })),
  getSingleEnumValueQueryParam: jest.fn(),
  getSingleValueQueryParam: jest.fn(),
}));

const mockFindValueInEnum = findValueInEnum as jest.MockedFunction<typeof findValueInEnum>;
const mockMaybe = maybe as jest.MockedFunction<typeof maybe>;
const mockGetSingleEnumValueQueryParam = getSingleEnumValueQueryParam as jest.MockedFunction<
  typeof getSingleEnumValueQueryParam
>;
const mockGetSingleValueQueryParam = getSingleValueQueryParam as jest.MockedFunction<
  typeof getSingleValueQueryParam
>;

// Import after mocking
import {
  areFiltersApplied,
  COLLECTION_FILTERS_KEY,
  getActiveFilters,
  getFilterOpts,
  getFilterQueryParam,
  getFiltersCurrentTab,
  getFilterVariables,
  storageUtils,
} from "./filters";

describe("filters", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("COLLECTION_FILTERS_KEY", () => {
    it("should have the correct constant value", () => {
      // Assert
      expect(COLLECTION_FILTERS_KEY).toBe("collectionFilters");
    });
  });

  describe("getFilterOpts", () => {
    it("should return filter options with active channel when channel param is defined", () => {
      // Arrange
      const channels: Option[] = [
        { label: "Channel 1", value: "channel-1" },
        { label: "Channel 2", value: "channel-2" },
      ];
      const params: CollectionListUrlFilters = {
        channel: "channel-1",
      };

      mockMaybe.mockImplementation((fn, defaultValue) => {
        try {
          return fn();
        } catch {
          return defaultValue;
        }
      });
      mockFindValueInEnum.mockReturnValue(CollectionPublished.PUBLISHED);

      // Act
      const result = getFilterOpts(params, channels);

      // Assert
      expect(result.channel.active).toBe(true);
      expect(result.channel.choices).toEqual(channels);
      expect(result.channel.value).toBe("channel-1");
    });

    it("should return filter options with inactive channel when channel param is undefined", () => {
      // Arrange
      const channels: Option[] = [
        { label: "Channel 1", value: "channel-1" },
      ];
      const params: CollectionListUrlFilters = {};

      mockMaybe.mockImplementation((fn, defaultValue) => {
        try {
          return fn();
        } catch {
          return defaultValue;
        }
      });

      // Act
      const result = getFilterOpts(params, channels);

      // Assert
      expect(result.channel.active).toBe(false);
      expect(result.channel.choices).toEqual(channels);
      expect(result.channel.value).toBeUndefined();
    });

    it("should return filter options with active status when status param is defined", () => {
      // Arrange
      const channels: Option[] = [];
      const params: CollectionListUrlFilters = {
        status: CollectionPublished.PUBLISHED,
      };

      mockMaybe
        .mockImplementationOnce((fn, defaultValue) => {
          // First call for status active check
          try {
            return fn();
          } catch {
            return defaultValue;
          }
        })
        .mockImplementationOnce(() => CollectionPublished.PUBLISHED); // Second call for value

      mockFindValueInEnum.mockReturnValue(CollectionPublished.PUBLISHED);

      // Act
      const result = getFilterOpts(params, channels);

      // Assert
      expect(result.status.active).toBe(true);
      expect(result.status.value).toBe(CollectionPublished.PUBLISHED);
    });

    it("should return filter options with inactive status when status param is undefined", () => {
      // Arrange
      const channels: Option[] = [];
      const params: CollectionListUrlFilters = {};

      mockMaybe.mockImplementation((fn, defaultValue) => {
        try {
          return fn();
        } catch {
          return defaultValue;
        }
      });

      // Act
      const result = getFilterOpts(params, channels);

      // Assert
      expect(result.status.active).toBe(false);
    });

    it("should handle empty channels array", () => {
      // Arrange
      const channels: Option[] = [];
      const params: CollectionListUrlFilters = {
        channel: "channel-1",
      };

      mockMaybe.mockImplementation((fn, defaultValue) => {
        try {
          return fn();
        } catch {
          return defaultValue;
        }
      });

      // Act
      const result = getFilterOpts(params, channels);

      // Assert
      expect(result.channel.choices).toEqual([]);
    });

    it("should handle both channel and status params defined", () => {
      // Arrange
      const channels: Option[] = [
        { label: "Channel 1", value: "channel-1" },
      ];
      const params: CollectionListUrlFilters = {
        channel: "channel-1",
        status: CollectionPublished.HIDDEN,
      };

      mockMaybe.mockImplementation((fn, defaultValue) => {
        try {
          return fn();
        } catch {
          return defaultValue;
        }
      });
      mockFindValueInEnum.mockReturnValue(CollectionPublished.HIDDEN);

      // Act
      const result = getFilterOpts(params, channels);

      // Assert
      expect(result.channel.active).toBe(true);
      expect(result.channel.value).toBe("channel-1");
      expect(result.status.active).toBe(true);
      expect(result.status.value).toBe(CollectionPublished.HIDDEN);
    });
  });

  describe("getFilterVariables", () => {
    it("should return filter variables with published status when status param exists", () => {
      // Arrange
      const params: CollectionListUrlFilters = {
        status: CollectionPublished.PUBLISHED,
        query: "test query",
      };

      mockFindValueInEnum.mockReturnValue(CollectionPublished.PUBLISHED);

      // Act
      const result = getFilterVariables(params);

      // Assert
      expect(result).toEqual({
        published: CollectionPublished.PUBLISHED,
        search: "test query",
      });
      expect(mockFindValueInEnum).toHaveBeenCalledWith(
        params.status,
        CollectionPublished,
      );
    });

    it("should return filter variables with hidden status when status param is HIDDEN", () => {
      // Arrange
      const params: CollectionListUrlFilters = {
        status: CollectionPublished.HIDDEN,
      };

      mockFindValueInEnum.mockReturnValue(CollectionPublished.HIDDEN);

      // Act
      const result = getFilterVariables(params);

      // Assert
      expect(result).toEqual({
        published: CollectionPublished.HIDDEN,
        search: undefined,
      });
    });

    it("should return filter variables with undefined published when status param does not exist", () => {
      // Arrange
      const params: CollectionListUrlFilters = {
        query: "search term",
      };

      // Act
      const result = getFilterVariables(params);

      // Assert
      expect(result).toEqual({
        published: undefined,
        search: "search term",
      });
      expect(mockFindValueInEnum).not.toHaveBeenCalled();
    });

    it("should return filter variables with undefined search when query param does not exist", () => {
      // Arrange
      const params: CollectionListUrlFilters = {};

      // Act
      const result = getFilterVariables(params);

      // Assert
      expect(result).toEqual({
        published: undefined,
        search: undefined,
      });
    });

    it("should handle empty params object", () => {
      // Arrange
      const params: CollectionListUrlFilters = {};

      // Act
      const result = getFilterVariables(params);

      // Assert
      expect(result).toEqual({
        published: undefined,
        search: undefined,
      });
    });

    it("should handle params with empty query string", () => {
      // Arrange
      const params: CollectionListUrlFilters = {
        query: "",
      };

      // Act
      const result = getFilterVariables(params);

      // Assert
      expect(result.search).toBe("");
    });

    it("should handle params with only status", () => {
      // Arrange
      const params: CollectionListUrlFilters = {
        status: CollectionPublished.PUBLISHED,
      };

      mockFindValueInEnum.mockReturnValue(CollectionPublished.PUBLISHED);

      // Act
      const result = getFilterVariables(params);

      // Assert
      expect(result).toEqual({
        published: CollectionPublished.PUBLISHED,
        search: undefined,
      });
    });

    it("should handle params with only query", () => {
      // Arrange
      const params: CollectionListUrlFilters = {
        query: "only query",
      };

      // Act
      const result = getFilterVariables(params);

      // Assert
      expect(result).toEqual({
        published: undefined,
        search: "only query",
      });
    });
  });

  describe("getFilterQueryParam", () => {
    it("should return query params for status filter", () => {
      // Arrange
      const filter: any = {
        name: CollectionFilterKeys.status,
        label: "Status",
        value: [CollectionPublished.PUBLISHED],
      };

      const expectedResult: CollectionListUrlFilters = {
        status: CollectionPublished.PUBLISHED,
      };

      mockGetSingleEnumValueQueryParam.mockReturnValue(expectedResult);

      // Act
      const result = getFilterQueryParam(filter);

      // Assert
      expect(result).toEqual(expectedResult);
      expect(mockGetSingleEnumValueQueryParam).toHaveBeenCalledWith(
        filter,
        CollectionListUrlFiltersEnum.status,
        CollectionPublished,
      );
    });

    it("should return query params for channel filter", () => {
      // Arrange
      const filter: any = {
        name: CollectionFilterKeys.channel,
        label: "Channel",
        value: ["channel-1"],
      };

      const expectedResult: CollectionListUrlFilters = {
        channel: "channel-1",
      };

      mockGetSingleValueQueryParam.mockReturnValue(expectedResult);

      // Act
      const result = getFilterQueryParam(filter);

      // Assert
      expect(result).toEqual(expectedResult);
      expect(mockGetSingleValueQueryParam).toHaveBeenCalledWith(
        filter,
        CollectionListUrlFiltersEnum.channel,
      );
    });

    it("should handle status filter with HIDDEN value", () => {
      // Arrange
      const filter: any = {
        name: CollectionFilterKeys.status,
        label: "Status",
        value: [CollectionPublished.HIDDEN],
      };

      const expectedResult: CollectionListUrlFilters = {
        status: CollectionPublished.HIDDEN,
      };

      mockGetSingleEnumValueQueryParam.mockReturnValue(expectedResult);

      // Act
      const result = getFilterQueryParam(filter);

      // Assert
      expect(result).toEqual(expectedResult);
    });

    it("should handle channel filter with different channel id", () => {
      // Arrange
      const filter: any = {
        name: CollectionFilterKeys.channel,
        label: "Channel",
        value: ["channel-xyz-123"],
      };

      const expectedResult: CollectionListUrlFilters = {
        channel: "channel-xyz-123",
      };

      mockGetSingleValueQueryParam.mockReturnValue(expectedResult);

      // Act
      const result = getFilterQueryParam(filter);

      // Assert
      expect(result).toEqual(expectedResult);
    });

    it("should handle empty value array for status filter", () => {
      // Arrange
      const filter: any = {
        name: CollectionFilterKeys.status,
        label: "Status",
        value: [],
      };

      const expectedResult: CollectionListUrlFilters = {};

      mockGetSingleEnumValueQueryParam.mockReturnValue(expectedResult);

      // Act
      const result = getFilterQueryParam(filter);

      // Assert
      expect(result).toEqual(expectedResult);
    });

    it("should handle empty value array for channel filter", () => {
      // Arrange
      const filter: any = {
        name: CollectionFilterKeys.channel,
        label: "Channel",
        value: [],
      };

      const expectedResult: CollectionListUrlFilters = {};

      mockGetSingleValueQueryParam.mockReturnValue(expectedResult);

      // Act
      const result = getFilterQueryParam(filter);

      // Assert
      expect(result).toEqual(expectedResult);
    });

    it("should handle status filter with multiple values", () => {
      // Arrange
      const filter: any = {
        name: CollectionFilterKeys.status,
        label: "Status",
        value: [CollectionPublished.PUBLISHED, CollectionPublished.HIDDEN],
      };

      const expectedResult: CollectionListUrlFilters = {
        status: CollectionPublished.PUBLISHED,
      };

      mockGetSingleEnumValueQueryParam.mockReturnValue(expectedResult);

      // Act
      const result = getFilterQueryParam(filter);

      // Assert
      expect(result).toEqual(expectedResult);
    });
  });

  describe("storageUtils", () => {
    it("should expose storageUtils instance", () => {
      // Assert
      expect(storageUtils).toBeDefined();
      expect(storageUtils).toHaveProperty("saveTab");
      expect(storageUtils).toHaveProperty("getTab");
      expect(storageUtils).toHaveProperty("clearTab");
    });
  });

  describe("filter utility functions", () => {
    it("should expose areFiltersApplied function", () => {
      // Assert
      expect(areFiltersApplied).toBeDefined();
      expect(typeof areFiltersApplied).toBe("function");
    });

    it("should expose getActiveFilters function", () => {
      // Assert
      expect(getActiveFilters).toBeDefined();
      expect(typeof getActiveFilters).toBe("function");
    });

    it("should expose getFiltersCurrentTab function", () => {
      // Assert
      expect(getFiltersCurrentTab).toBeDefined();
      expect(typeof getFiltersCurrentTab).toBe("function");
    });
  });

  describe("integration scenarios", () => {
    it("should work with both channel and status filters active", () => {
      // Arrange
      const channels: Option[] = [
        { label: "Main Channel", value: "main" },
      ];
      const params: CollectionListUrlFilters = {
        channel: "main",
        status: CollectionPublished.PUBLISHED,
        query: "integration test",
      };

      mockMaybe.mockImplementation((fn, defaultValue) => {
        try {
          return fn();
        } catch {
          return defaultValue;
        }
      });
      mockFindValueInEnum.mockReturnValue(CollectionPublished.PUBLISHED);

      // Act
      const filterOpts = getFilterOpts(params, channels);
      const filterVars = getFilterVariables(params);

      // Assert
      expect(filterOpts.channel.active).toBe(true);
      expect(filterOpts.status.active).toBe(true);
      expect(filterVars.published).toBe(CollectionPublished.PUBLISHED);
      expect(filterVars.search).toBe("integration test");
    });

    it("should work with no filters active", () => {
      // Arrange
      const channels: Option[] = [];
      const params: CollectionListUrlFilters = {};

      mockMaybe.mockImplementation((fn, defaultValue) => {
        try {
          return fn();
        } catch {
          return defaultValue;
        }
      });

      // Act
      const filterOpts = getFilterOpts(params, channels);
      const filterVars = getFilterVariables(params);

      // Assert
      expect(filterOpts.channel.active).toBe(false);
      expect(filterOpts.status.active).toBe(false);
      expect(filterVars.published).toBeUndefined();
      expect(filterVars.search).toBeUndefined();
    });

    it("should work with only channel filter active", () => {
      // Arrange
      const channels: Option[] = [
        { label: "Channel A", value: "channel-a" },
        { label: "Channel B", value: "channel-b" },
      ];
      const params: CollectionListUrlFilters = {
        channel: "channel-a",
      };

      mockMaybe.mockImplementation((fn, defaultValue) => {
        try {
          return fn();
        } catch {
          return defaultValue;
        }
      });

      // Act
      const filterOpts = getFilterOpts(params, channels);
      const filterVars = getFilterVariables(params);

      // Assert
      expect(filterOpts.channel.active).toBe(true);
      expect(filterOpts.channel.value).toBe("channel-a");
      expect(filterOpts.status.active).toBe(false);
      expect(filterVars.published).toBeUndefined();
    });

    it("should work with only status filter active", () => {
      // Arrange
      const channels: Option[] = [];
      const params: CollectionListUrlFilters = {
        status: CollectionPublished.HIDDEN,
      };

      mockMaybe.mockImplementation((fn, defaultValue) => {
        try {
          return fn();
        } catch {
          return defaultValue;
        }
      });
      mockFindValueInEnum.mockReturnValue(CollectionPublished.HIDDEN);

      // Act
      const filterOpts = getFilterOpts(params, channels);
      const filterVars = getFilterVariables(params);

      // Assert
      expect(filterOpts.channel.active).toBe(false);
      expect(filterOpts.status.active).toBe(true);
      expect(filterVars.published).toBe(CollectionPublished.HIDDEN);
    });

    it("should work with only query filter", () => {
      // Arrange
      const channels: Option[] = [];
      const params: CollectionListUrlFilters = {
        query: "search query",
      };

      mockMaybe.mockImplementation((fn, defaultValue) => {
        try {
          return fn();
        } catch {
          return defaultValue;
        }
      });

      // Act
      const filterOpts = getFilterOpts(params, channels);
      const filterVars = getFilterVariables(params);

      // Assert
      expect(filterOpts.channel.active).toBe(false);
      expect(filterOpts.status.active).toBe(false);
      expect(filterVars.published).toBeUndefined();
      expect(filterVars.search).toBe("search query");
    });

    it("should handle complete scenario with all params and filters", () => {
      // Arrange
      const channels: Option[] = [
        { label: "Channel 1", value: "ch1" },
        { label: "Channel 2", value: "ch2" },
      ];
      const params: CollectionListUrlFilters = {
        channel: "ch2",
        status: CollectionPublished.PUBLISHED,
        query: "complete test",
      };

      const statusFilter: any = {
        name: CollectionFilterKeys.status,
        value: [CollectionPublished.PUBLISHED],
      };

      const channelFilter: any = {
        name: CollectionFilterKeys.channel,
        value: ["ch2"],
      };

      mockMaybe.mockImplementation((fn, defaultValue) => {
        try {
          return fn();
        } catch {
          return defaultValue;
        }
      });
      mockFindValueInEnum.mockReturnValue(CollectionPublished.PUBLISHED);
      mockGetSingleEnumValueQueryParam.mockReturnValue({ status: CollectionPublished.PUBLISHED });
      mockGetSingleValueQueryParam.mockReturnValue({ channel: "ch2" });

      // Act
      const filterOpts = getFilterOpts(params, channels);
      const filterVars = getFilterVariables(params);
      const statusQueryParam = getFilterQueryParam(statusFilter);
      const channelQueryParam = getFilterQueryParam(channelFilter);

      // Assert
      expect(filterOpts.channel.active).toBe(true);
      expect(filterOpts.channel.value).toBe("ch2");
      expect(filterOpts.status.active).toBe(true);
      expect(filterVars.published).toBe(CollectionPublished.PUBLISHED);
      expect(filterVars.search).toBe("complete test");
      expect(statusQueryParam).toEqual({ status: CollectionPublished.PUBLISHED });
      expect(channelQueryParam).toEqual({ channel: "ch2" });
    });
  });
});