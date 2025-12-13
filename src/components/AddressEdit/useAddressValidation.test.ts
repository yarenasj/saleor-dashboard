import {
  AddressValidationRulesQuery,
  useAddressValidationRulesQuery,
} from "@dashboard/graphql";
import { renderHook } from "@testing-library/react-hooks";

import { selectRules, useAddressValidation } from "./useAddressValidation";

// Mock dependencies
jest.mock("@dashboard/graphql", () => ({
  CountryCode: {
    US: "US",
    GB: "GB",
    CA: "CA",
    FR: "FR",
  },
  useAddressValidationRulesQuery: jest.fn(),
}));

const mockUseAddressValidationRulesQuery = useAddressValidationRulesQuery as jest.MockedFunction<
  typeof useAddressValidationRulesQuery
>;

describe("useAddressValidation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("selectRules", () => {
    it("should return default values when data is null", () => {
      // Act
      const result = selectRules(null);

      // Assert
      expect(result).toEqual({
        countryAreaChoices: [],
        allowedFields: [],
      });
    });

    it("should return default values when data is undefined", () => {
      // Act
      const result = selectRules(undefined);

      // Assert
      expect(result).toEqual({
        countryAreaChoices: [],
        allowedFields: [],
      });
    });

    it("should return default values when addressValidationRules is null", () => {
      // Arrange
      const data: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: null,
      };

      // Act
      const result = selectRules(data);

      // Assert
      expect(result).toEqual({
        countryAreaChoices: [],
        allowedFields: [],
      });
    });

    it("should return addressValidationRules when data is valid", () => {
        // Arrange
        const data: AddressValidationRulesQuery = {
            __typename: "Query",
            addressValidationRules: {
            __typename: "AddressValidationData",
            countryAreaChoices: [
                { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
                { __typename: "ChoiceValue", verbose: "New York", raw: "NY" },
            ],
            allowedFields: ["city", "postalCode", "countryArea"],
            },
        };

        // Act
        const result = selectRules(data);

        // Assert
        expect(result).toEqual({
            __typename: "AddressValidationData",
            countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
            { __typename: "ChoiceValue", verbose: "New York", raw: "NY" },
            ],
            allowedFields: ["city", "postalCode", "countryArea"],
        });
    });

    it("should handle empty countryAreaChoices and allowedFields", () => {
        // Arrange
        const data: AddressValidationRulesQuery = {
            __typename: "Query",
            addressValidationRules: {
            __typename: "AddressValidationData",
            countryAreaChoices: [],
            allowedFields: [],
            },
        };

        // Act
        const result = selectRules(data);

        // Assert
        expect(result).toEqual({
            __typename: "AddressValidationData",
            countryAreaChoices: [],
            allowedFields: [],
        });
    });
  });

  describe("useAddressValidation", () => {
    it("should return areas and helper functions when data is loaded", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
            { __typename: "ChoiceValue", verbose: "Texas", raw: "TX" },
          ],
          allowedFields: ["city", "postalCode", "countryArea"],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.areas).toEqual([
        { label: "California", value: "California", raw: "CA" },
        { label: "Texas", value: "Texas", raw: "TX" },
      ]);
      expect(result.current.loading).toBe(false);
      expect(typeof result.current.isFieldAllowed).toBe("function");
      expect(typeof result.current.getDisplayValue).toBe("function");
    });

    it("should return empty areas when data is null", () => {
      // Arrange
      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: null,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.areas).toEqual([]);
      expect(result.current.loading).toBe(false);
    });

    it("should return loading true when query is loading", () => {
      // Arrange
      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: undefined,
        loading: true,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.loading).toBe(true);
    });

    it("should skip query when country is undefined", () => {
      // Arrange
      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: undefined,
        loading: false,
      } as any);

      // Act
      renderHook(() => useAddressValidation(undefined));

      // Assert
      expect(mockUseAddressValidationRulesQuery).toHaveBeenCalledWith({
        variables: { countryCode: undefined },
        skip: true,
      });
    });

    it("should call query with correct country code", () => {
      // Arrange
      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: null,
        loading: false,
      } as any);

      // Act
      renderHook(() => useAddressValidation("US"));

      // Assert
      expect(mockUseAddressValidationRulesQuery).toHaveBeenCalledWith({
        variables: { countryCode: "US" },
        skip: false,
      });
    });

    it("should handle country code for different countries", () => {
      // Arrange
      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: null,
        loading: false,
      } as any);

      // Act
      renderHook(() => useAddressValidation("GB"));

      // Assert
      expect(mockUseAddressValidationRulesQuery).toHaveBeenCalledWith({
        variables: { countryCode: "GB" },
        skip: false,
      });
    });

    it("should handle null verbose and raw values", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: null, raw: null },
            { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
          ],
          allowedFields: ["city"],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.areas).toEqual([
        { label: null, value: null, raw: null },
        { label: "California", value: "California", raw: "CA" },
      ]);
    });
  });

  describe("isFieldAllowed", () => {
    it("should return true for allowed fields", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [],
          allowedFields: ["city", "postalCode", "countryArea"],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.isFieldAllowed("city")).toBe(true);
      expect(result.current.isFieldAllowed("postalCode")).toBe(true);
      expect(result.current.isFieldAllowed("countryArea")).toBe(true);
    });

    it("should return false for non-allowed fields", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [],
          allowedFields: ["city", "postalCode"],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.isFieldAllowed("streetAddress1")).toBe(false);
      expect(result.current.isFieldAllowed("phone")).toBe(false);
    });

    it("should return false when data is null", () => {
      // Arrange
      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: null,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.isFieldAllowed("city")).toBe(false);
    });

    it("should return false when data is undefined", () => {
      // Arrange
      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: undefined,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.isFieldAllowed("city")).toBe(false);
    });

    it("should handle empty allowedFields array", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [],
          allowedFields: [],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.isFieldAllowed("city")).toBe(false);
      expect(result.current.isFieldAllowed("postalCode")).toBe(false);
    });
  });

  describe("getDisplayValue", () => {
    it("should return empty string for null value", () => {
      // Arrange
      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: {
          __typename: "Query",
          addressValidationRules: {
            __typename: "AddressValidationData",
            countryAreaChoices: [],
            allowedFields: [],
          },
        },
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.getDisplayValue(null)).toBe("");
    });

    it("should return empty string for undefined value", () => {
      // Arrange
      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: {
          __typename: "Query",
          addressValidationRules: {
            __typename: "AddressValidationData",
            countryAreaChoices: [],
            allowedFields: [],
          },
        },
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.getDisplayValue(undefined)).toBe("");
    });

    it("should return empty string for empty string value", () => {
      // Arrange
      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: {
          __typename: "Query",
          addressValidationRules: {
            __typename: "AddressValidationData",
            countryAreaChoices: [],
            allowedFields: [],
          },
        },
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.getDisplayValue("")).toBe("");
    });

    it("should return verbose value for province code", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
            { __typename: "ChoiceValue", verbose: "New York", raw: "NY" },
          ],
          allowedFields: [],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.getDisplayValue("CA")).toBe("California");
      expect(result.current.getDisplayValue("NY")).toBe("New York");
    });

    it("should return original value for non-matching province code", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
          ],
          allowedFields: [],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.getDisplayValue("TX")).toBe("TX");
    });

    it("should return original value for non-province code format", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
          ],
          allowedFields: [],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.getDisplayValue("California")).toBe("California");
      expect(result.current.getDisplayValue("Los Angeles")).toBe("Los Angeles");
    });

    it("should return original value for lowercase code", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
          ],
          allowedFields: [],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.getDisplayValue("ca")).toBe("ca");
    });

    it("should return original value for mixed case code", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
          ],
          allowedFields: [],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.getDisplayValue("Ca")).toBe("Ca");
    });

    it("should return original value for codes longer than 2 characters", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
          ],
          allowedFields: [],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.getDisplayValue("CAL")).toBe("CAL");
      expect(result.current.getDisplayValue("CALIFORNIA")).toBe("CALIFORNIA");
    });

    it("should return original value for single character", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
          ],
          allowedFields: [],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.getDisplayValue("C")).toBe("C");
    });

    it("should handle empty areas array", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [],
          allowedFields: [],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.getDisplayValue("CA")).toBe("CA");
    });
  });

  describe("integration scenarios", () => {
    it("should handle complete US address validation", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: "California", raw: "CA" },
            { __typename: "ChoiceValue", verbose: "New York", raw: "NY" },
            { __typename: "ChoiceValue", verbose: "Texas", raw: "TX" },
          ],
          allowedFields: ["city", "postalCode", "countryArea", "streetAddress1"],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.areas).toHaveLength(3);
      expect(result.current.isFieldAllowed("city")).toBe(true);
      expect(result.current.isFieldAllowed("phone")).toBe(false);
      expect(result.current.getDisplayValue("CA")).toBe("California");
      expect(result.current.loading).toBe(false);
    });

    it("should handle country without area choices", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [],
          allowedFields: ["city", "postalCode"],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("FR"));

      // Assert
      expect(result.current.areas).toEqual([]);
      expect(result.current.isFieldAllowed("city")).toBe(true);
    });

    it("should handle null data gracefully", () => {
      // Arrange
      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: null,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("US"));

      // Assert
      expect(result.current.areas).toEqual([]);
      expect(result.current.isFieldAllowed("city")).toBe(false);
      expect(result.current.getDisplayValue("CA")).toBe("CA");
      expect(result.current.loading).toBe(false);
    });

    it("should handle multiple province codes correctly", () => {
      // Arrange
      const mockData: AddressValidationRulesQuery = {
        __typename: "Query",
        addressValidationRules: {
          __typename: "AddressValidationData",
          countryAreaChoices: [
            { __typename: "ChoiceValue", verbose: "Ontario", raw: "ON" },
            { __typename: "ChoiceValue", verbose: "Quebec", raw: "QC" },
            { __typename: "ChoiceValue", verbose: "British Columbia", raw: "BC" },
          ],
          allowedFields: ["countryArea"],
        },
      };

      mockUseAddressValidationRulesQuery.mockReturnValue({
        data: mockData,
        loading: false,
      } as any);

      // Act
      const { result } = renderHook(() => useAddressValidation("CA"));

      // Assert
      expect(result.current.getDisplayValue("ON")).toBe("Ontario");
      expect(result.current.getDisplayValue("QC")).toBe("Quebec");
      expect(result.current.getDisplayValue("BC")).toBe("British Columbia");
      expect(result.current.getDisplayValue("AB")).toBe("AB"); // Not in list
    });
  });
});