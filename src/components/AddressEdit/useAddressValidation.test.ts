/* eslint-disable @typescript-eslint/no-require-imports */
import { renderHook } from "@testing-library/react-hooks";

import { selectRules, useAddressValidation } from "./useAddressValidation";

// Mock @dashboard/graphql y el hook Apollo
jest.mock("@dashboard/graphql", () => {
  const actual = jest.requireActual("@dashboard/graphql");
  
  return {
    ...actual,
    useAddressValidationRulesQuery: jest.fn(),
    CountryCode: { AR: "AR", US: "US", CO: "CO" },
  };
});

const useAddressValidationRulesQuery = require("@dashboard/graphql").useAddressValidationRulesQuery;

describe("selectRules", () => {
  it("returns rules if addressValidationRules exists", () => {
    const data = {
      addressValidationRules: {
        countryAreaChoices: [{ verbose: "Buenos Aires", raw: "BA" }],
        allowedFields: ["city", "countryArea"]
      }
    };
    
    expect(selectRules(data as any)).toBe(data.addressValidationRules);
  });

  it("returns empty object if data is null", () => {
    expect(selectRules(null)).toEqual({ countryAreaChoices: [], allowedFields: [] });
  });

  it("returns empty object if addressValidationRules is missing", () => {
    expect(selectRules({ notRules: 1 } as any)).toEqual({ countryAreaChoices: [], allowedFields: [] });
  });
});

describe("useAddressValidation (public hook)", () => {
  beforeEach(() => {
    useAddressValidationRulesQuery.mockReset();
    useAddressValidationRulesQuery.mockReturnValue({
      data: {
        addressValidationRules: {
          allowedFields: ["city", "countryArea"],
          countryAreaChoices: [
            { verbose: "Buenos Aires", raw: "BA" }
          ],
        },
      },
      loading: false,
    });
  });

  it("devuelve áreas, campo permitido y valor de display correctamente", () => {
    const { result } = renderHook(() => useAddressValidation("AR"));

    expect(result.current.loading).toBe(false);
    expect(result.current.areas).toEqual([
      { label: "Buenos Aires", value: "Buenos Aires", raw: "BA" }
    ]);
    expect(result.current.isFieldAllowed("city")).toBe(true);
    expect(result.current.isFieldAllowed("addressLine1")).toBe(false);
    expect(result.current.getDisplayValue("BA")).toBe("Buenos Aires");
  });

  it("devuelve estructuras vacías si no hay resultados", () => {
    useAddressValidationRulesQuery.mockReturnValueOnce({ data: undefined, loading: false });

    const { result } = renderHook(() => useAddressValidation("AR"));

    expect(result.current.loading).toBe(false);
    expect(result.current.areas).toEqual([]);
    expect(result.current.isFieldAllowed("city")).toBe(false);
    expect(result.current.getDisplayValue(null)).toBe("");
  });
});