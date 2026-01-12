import { FilterContainer, FilterElement } from "../FilterElement";
import { getFilterElement } from "./utils";

describe("ConditionalFilter/API/utils", () => {
  describe("getFilterElement", () => {
    it("should return filter element at given index", () => {
      const filterElement: FilterElement = {
        type: "text",
        value: "test",
      } as any;
      const value: FilterContainer = [filterElement];

      const result = getFilterElement(value, 0);

      expect(result).toBe(filterElement);
    });

    it("should throw error when element is a string", () => {
      const value: FilterContainer = ["string-value"] as any;

      expect(() => getFilterElement(value, 0)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when element is an array", () => {
      const value: FilterContainer = [["nested", "array"]] as any;

      expect(() => getFilterElement(value, 0)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when element is undefined", () => {
      const value: FilterContainer = [] as any;

      expect(() => getFilterElement(value, 0)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should return correct element from multiple elements", () => {
      const filterElement1: FilterElement = {
        type: "text",
        value: "first",
      } as any;
      const filterElement2: FilterElement = {
        type: "number",
        value: 42,
      } as any;
      const value: FilterContainer = [filterElement1, filterElement2];

      const result = getFilterElement(value, 1);

      expect(result).toBe(filterElement2);
    });

    it("should handle complex filter element objects", () => {
      const filterElement: FilterElement = {
        type: "select",
        value: { id: "1", label: "Option 1" },
        options: [
          { id: "1", label: "Option 1" },
          { id: "2", label: "Option 2" },
        ],
      } as any;
      const value: FilterContainer = [filterElement];

      const result = getFilterElement(value, 0) as any;

      expect(result).toBe(filterElement);
      expect(result.type).toBe("select");
    });

    it("should throw error for null element", () => {
      const value: FilterContainer = [null] as any;

      expect(() => getFilterElement(value, 0)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should work with index beyond array length", () => {
      const value: FilterContainer = [] as any;

      expect(() => getFilterElement(value, 5)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });
  });
});
