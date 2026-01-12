import { CountryCode, useAddressValidationRulesQuery } from "@dashboard/graphql";
import { renderHook } from "@testing-library/react-hooks";

import { useAddressValidation } from "./useAddressValidation";

jest.mock("@dashboard/graphql");

describe("useAddressValidation", () => {
  const mockQueryResult = {
    data: {
      addressValidationRules: {
        countryAreaChoices: [
          { verbose: "California", raw: "CA" },
          { verbose: "New York", raw: "NY" },
        ],
        allowedFields: ["city", "countryArea", "postalCode"],
      },
    },
    loading: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useAddressValidationRulesQuery as jest.Mock).mockReturnValue(mockQueryResult);
  });

  it("should return areas from query data", () => {
    const { result } = renderHook(() => useAddressValidation("US"));

    expect(result.current.areas).toHaveLength(2);
    expect(result.current.areas[0].label).toBe("California");
    expect(result.current.areas[0].value).toBe("California");
    expect(result.current.areas[0].raw).toBe("CA");
  });

  it("should check if field is allowed", () => {
    const { result } = renderHook(() => useAddressValidation("US"));

    expect(result.current.isFieldAllowed("city")).toBe(true);
    expect(result.current.isFieldAllowed("countryArea")).toBe(true);
    expect(result.current.isFieldAllowed("streetAddress1")).toBe(false);
  });

  it("should get display value for province code", () => {
    const { result } = renderHook(() => useAddressValidation("US"));

    const displayValue = result.current.getDisplayValue("CA");

    expect(displayValue).toBe("California");
  });

  it("should get display value for full name", () => {
    const { result } = renderHook(() => useAddressValidation("US"));

    const displayValue = result.current.getDisplayValue("California");

    expect(displayValue).toBe("California");
  });

  it("should return empty string for null value", () => {
    const { result } = renderHook(() => useAddressValidation("US"));

    const displayValue = result.current.getDisplayValue(null);

    expect(displayValue).toBe("");
  });

  it("should return empty string for undefined value", () => {
    const { result } = renderHook(() => useAddressValidation("US"));

    const displayValue = result.current.getDisplayValue(undefined);

    expect(displayValue).toBe("");
  });

  it("should return original value for unknown province code", () => {
    const { result } = renderHook(() => useAddressValidation("US"));

    const displayValue = result.current.getDisplayValue("XX");

    expect(displayValue).toBe("XX");
  });

  it("should skip query when no country provided", () => {
    (useAddressValidationRulesQuery as jest.Mock).mockReturnValue({
      data: null,
      loading: false,
    });

    renderHook(() => useAddressValidation(undefined));

    expect(useAddressValidationRulesQuery).toHaveBeenCalledWith({
      variables: { countryCode: undefined },
      skip: true,
    });
  });

  it("should return loading state", () => {
    (useAddressValidationRulesQuery as jest.Mock).mockReturnValue({
      data: null,
      loading: true,
    });

    const { result } = renderHook(() => useAddressValidation("US"));

    expect(result.current.loading).toBe(true);
  });

  it("should handle null data", () => {
    (useAddressValidationRulesQuery as jest.Mock).mockReturnValue({
      data: null,
      loading: false,
    });

    const { result } = renderHook(() => useAddressValidation("US"));

    expect(result.current.areas).toEqual([]);
    expect(result.current.isFieldAllowed("city")).toBe(false);
  });

  it("should handle empty countryAreaChoices", () => {
    (useAddressValidationRulesQuery as jest.Mock).mockReturnValue({
      data: {
        addressValidationRules: {
          countryAreaChoices: [],
          allowedFields: ["city"],
        },
      },
      loading: false,
    });

    const { result } = renderHook(() => useAddressValidation("US"));

    expect(result.current.areas).toEqual([]);
  });

  it("should use CountryCode enum", () => {
    renderHook(() => useAddressValidation("US"));

    expect(useAddressValidationRulesQuery).toHaveBeenCalledWith({
      variables: { countryCode: CountryCode.US },
      skip: false,
    });
  });

  it("should handle lowercase province codes", () => {
    const { result } = renderHook(() => useAddressValidation("US"));

    const displayValue = result.current.getDisplayValue("ca");

    expect(displayValue).toBe("ca");
  });

  it("should identify province codes correctly", () => {
    const { result } = renderHook(() => useAddressValidation("US"));

    expect(result.current.getDisplayValue("CA")).toBe("California");
    expect(result.current.getDisplayValue("CAL")).toBe("CAL");
  });
});
