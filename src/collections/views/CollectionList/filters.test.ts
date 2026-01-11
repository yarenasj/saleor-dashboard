import {
  COLLECTION_FILTERS_KEY,
  getFilterOpts,
  getFilterVariables,
  getFilterQueryParam,
  storageUtils,
  areFiltersApplied,
  getActiveFilters,
  getFiltersCurrentTab,
} from "./filters";
import {
  CollectionFilterKeys,
  CollectionListFilterOpts,
} from "@dashboard/collections/components/CollectionListPage";
import { CollectionListUrlFiltersEnum } from "../../urls";
jest.mock("../../../utils/filters", () => {
  const createFilterTabUtilsMock = jest.fn().mockReturnValue("storage-utils" as any);
  const areFiltersAppliedMock = jest.fn();
  const getActiveFiltersMock = jest.fn();
  const getFiltersCurrentTabMock = jest.fn();
  const createFilterUtilsMock = jest.fn().mockReturnValue({
    areFiltersApplied: areFiltersAppliedMock,
    getActiveFilters: getActiveFiltersMock,
    getFiltersCurrentTab: getFiltersCurrentTabMock,
  });

  const getSingleEnumValueQueryParam = jest.fn((filter, paramName) => ({
    [paramName]: "STATUS",
  }));
  const getSingleValueQueryParam = jest.fn((filter, paramName) => ({
    [paramName]: "CHANNEL",
  }));

  return {
    __esModule: true,
    createFilterTabUtils: createFilterTabUtilsMock,
    createFilterUtils: createFilterUtilsMock,
    getSingleEnumValueQueryParam,
    getSingleValueQueryParam,
    __mocks__: {
      createFilterTabUtilsMock,
      areFiltersAppliedMock,
      getActiveFiltersMock,
      getFiltersCurrentTabMock,
    },
  };
});

const {
  __mocks__: {
    createFilterTabUtilsMock,
    areFiltersAppliedMock,
    getActiveFiltersMock,
    getFiltersCurrentTabMock,
  },
} = require("../../../utils/filters") as any;

describe("collection list filters utils", () => {
  it("uses COLLECTION_FILTERS_KEY when creating storage utils", () => {
    expect(COLLECTION_FILTERS_KEY).toBe("collectionFilters");
    expect(storageUtils).toBe("storage-utils");
    expect(createFilterTabUtilsMock).toHaveBeenCalledWith("collectionFilters");
  });

  it("exposes filter utils from createFilterUtils", () => {
    const params = { status: "PUBLISHED" } as any;

    const opts: CollectionListFilterOpts = getFilterOpts(params, []);

    expect(opts.channel.active).toBe(false);
    expect(opts.status.active).toBe(true);

    const gqlVars = getFilterVariables({ status: "PUBLISHED", query: "summer" } as any);

    expect(gqlVars.search).toBe("summer");
    expect(gqlVars).toHaveProperty("published");

    const statusFilter = {
      name: CollectionFilterKeys.status,
      value: ["PUBLISHED"],
    } as any;

    const channelFilter = {
      name: CollectionFilterKeys.channel,
      value: "channel-1",
    } as any;

    const statusResult = getFilterQueryParam(statusFilter);
    const channelResult = getFilterQueryParam(channelFilter);

    expect(statusResult).toEqual({ [CollectionListUrlFiltersEnum.status]: "STATUS" });
    expect(channelResult).toEqual({ [CollectionListUrlFiltersEnum.channel]: "CHANNEL" });

    expect(typeof areFiltersApplied).toBe("function");
    expect(typeof getActiveFilters).toBe("function");
    expect(typeof getFiltersCurrentTab).toBe("function");

    // Call through to ensure they are wired correctly
    areFiltersApplied({} as any);
    getActiveFilters({} as any);
    getFiltersCurrentTab({ activeTab: undefined } as any, []);

    expect(areFiltersAppliedMock).toHaveBeenCalled();
    expect(getActiveFiltersMock).toHaveBeenCalled();
    expect(getFiltersCurrentTabMock).toHaveBeenCalled();
  });
});
