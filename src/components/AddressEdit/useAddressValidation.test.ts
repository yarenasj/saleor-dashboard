import { renderHook } from "@testing-library/react-hooks";

import { selectRules, useAddressValidation } from "./useAddressValidation";
import { useAddressValidationRulesQuery } from "@dashboard/graphql";

jest.mock("@dashboard/graphql", () => ({
  __esModule: true,
  useAddressValidationRulesQuery: jest.fn(),
  CountryCode: {
    US: "US",
  },
}));

const mockedUseAddressValidationRulesQuery =
  useAddressValidationRulesQuery as jest.MockedFunction<typeof useAddressValidationRulesQuery>;

describe("selectRules", () => {
  it("returns empty choices and fields when no data", () => {
    expect(selectRules(null as any)).toEqual({ countryAreaChoices: [], allowedFields: [] });
    expect(selectRules(undefined as any)).toEqual({ countryAreaChoices: [], allowedFields: [] });
    expect(selectRules({ addressValidationRules: null } as any)).toEqual({
      countryAreaChoices: [],
      allowedFields: [],
    });
  });

  it("returns addressValidationRules when present", () => {
    const rules = { countryAreaChoices: [{ raw: "CA" }], allowedFields: ["city"] } as any;

    expect(selectRules({ addressValidationRules: rules } as any)).toBe(rules);
  });
});

describe("useAddressValidation", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("calls validation rules query when country code is provided and exposes areas and helpers", () => {
    const responseData = {
      addressValidationRules: {
        countryAreaChoices: [
          { verbose: "California", raw: "CA" },
          { verbose: "New York", raw: "NY" },
        ],
        allowedFields: ["city", "countryArea"],
      },
    } as any;

    mockedUseAddressValidationRulesQuery.mockReturnValue({
      data: responseData,
      loading: false,
    } as any);

    const { result } = renderHook(() => useAddressValidation("US"));

    expect(mockedUseAddressValidationRulesQuery).toHaveBeenCalledWith({
      variables: { countryCode: "US" },
      skip: false,
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.areas).toEqual([
      { label: "California", value: "California", raw: "CA" },
      { label: "New York", value: "New York", raw: "NY" },
    ]);

    expect(result.current.isFieldAllowed("city")).toBe(true);
    expect(result.current.isFieldAllowed("postalCode")).toBe(false);

    expect(result.current.getDisplayValue(null)).toBe("");
    expect(result.current.getDisplayValue("CA")).toBe("California");
    expect(result.current.getDisplayValue("ZZ")).toBe("ZZ");
    expect(result.current.getDisplayValue("Some City")).toBe("Some City");
  });

  it("skips query when no country provided and returns empty data", () => {
    mockedUseAddressValidationRulesQuery.mockReturnValue({
      data: null,
      loading: false,
    } as any);

    const { result } = renderHook(() => useAddressValidation(undefined));

    expect(mockedUseAddressValidationRulesQuery).toHaveBeenCalledWith({
      variables: { countryCode: undefined },
      skip: true,
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.areas).toEqual([]);
    expect(result.current.isFieldAllowed("city")).toBe(false);
    expect(result.current.getDisplayValue(null)).toBe("");
  });
});
