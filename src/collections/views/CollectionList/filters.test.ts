// filters.test.ts

import {
  getFilterOpts,
  getFilterQueryParam,
  getFilterVariables,
} from "./filters";

// ------- MOCKS COMPLETOS (TODO EN UN SOLO ARCHIVO) -------

const findValueInEnumMock = jest.fn((value) => value);

jest.mock("@dashboard/collections/components/CollectionListPage", () => ({
  CollectionFilterKeys: { channel: "channel", status: "status" },
}));

jest.mock("@dashboard/graphql", () => ({
  CollectionPublished: { PUBLISHED: "PUBLISHED", HIDDEN: "HIDDEN" },
}));

jest.mock("@dashboard/misc", () => ({
  maybe: jest.fn((cb, fallback) => {
    try {
      const result = cb();
      
      return result === undefined || result === "" ? fallback : result;
    } catch {
      return fallback;
    }
  }),
  findValueInEnum: (value: any) => findValueInEnumMock(value),
}));

const getSingleEnumValueQueryParam = jest.fn();
const getSingleValueQueryParam = jest.fn();

jest.mock("../../../utils/filters", () => ({
  createFilterTabUtils: jest.fn(() => ({
    save: jest.fn(), load: jest.fn(),
    delete: jest.fn(),
  })),
  createFilterUtils: jest.fn(() => ({
    areFiltersApplied: jest.fn(() => false),
    getActiveFilters: jest.fn(() => []),
    getFiltersCurrentTab: jest.fn(() => "current"),
  })),
  getSingleEnumValueQueryParam: (...args: any[]) => getSingleEnumValueQueryParam(...args),
  getSingleValueQueryParam: (...args: any[]) => getSingleValueQueryParam(...args),
}));

// ------- TESTS -------

describe("filters.ts utils", () => {
  beforeEach(() => {
    findValueInEnumMock.mockImplementation((value) => value);
    getSingleEnumValueQueryParam.mockReset();
    getSingleValueQueryParam.mockReset();
  });

  describe("getFilterOpts", () => {
    it("devuelve filterOpts con channel y status activos y con valores correctos", () => {
      const params = { channel: "us", status: "PUBLISHED" };
      const channels = [
        { label: "USA", value: "us" },
        { label: "Europe", value: "eu" },
      ];
      const opts = getFilterOpts(params, channels);

      expect(opts.channel.active).toBe(true);
      expect(opts.channel.choices).toEqual(channels);
      expect(opts.channel.value).toBe("us");
      expect(opts.status.active).toBe(true);
    });

    it("status y channel son inactivos si no aparecen en params", () => {
      const params = {};
      const channels: any[] = [];
      const opts = getFilterOpts(params, channels);

      expect(opts.channel.active).toBe(false);
      expect(opts.status.active).toBe(false);
      expect(opts.status.value).toBeUndefined();
    });
  });

  describe("getFilterVariables", () => {
    it("devuelve published y search si están en params", () => {
      const params = { status: "PUBLISHED", query: "Zapatos" };
      const vars = getFilterVariables(params);

      expect(vars.published).toBe("PUBLISHED");
      expect(vars.search).toBe("Zapatos");
    });

    it("devuelve undefined para published si falta status", () => {
      const params = { query: "Tazas" };
      const vars = getFilterVariables(params);

      expect(vars.published).toBeUndefined();
      expect(vars.search).toBe("Tazas");
    });
  });

  describe("getFilterQueryParam", () => {
    it("llama a getSingleEnumValueQueryParam si es filter de status", () => {
      const filter = { name: "status", value: "PUBLISHED" };
      
      getSingleEnumValueQueryParam.mockReturnValue({ status: "PUBLISHED" });

      const res = getFilterQueryParam(filter as any);

      expect(getSingleEnumValueQueryParam).toHaveBeenCalled();
      expect(res).toEqual({ status: "PUBLISHED" });
    });

    it("llama a getSingleValueQueryParam si es filter de channel", () => {
      const filter = { name: "channel", value: "eu" };

      getSingleValueQueryParam.mockReturnValue({ channel: "eu" });

      const res = getFilterQueryParam(filter as any);

      expect(getSingleValueQueryParam).toHaveBeenCalled();
      expect(res).toEqual({ channel: "eu" });
    });
  });
});