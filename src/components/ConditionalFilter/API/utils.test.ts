import { FilterContainer, FilterElement } from "../FilterElement";
import { Condition } from "../FilterElement/Condition";
import { ExpressionValue } from "../FilterElement/FilterElement";
import { getFilterElement } from "./utils";

describe("utils", () => {
  describe("getFilterElement", () => {
    // Helper function to create a valid FilterElement
    const createMockFilterElement = (overrides?: Partial<FilterElement>): FilterElement => {
      const defaultElement = new FilterElement(
        new ExpressionValue("name", "Name", "STATIC"),
        Condition.createEmpty(),
        false,
      );

      if (overrides) {
        Object.assign(defaultElement, overrides);
      }

      return defaultElement;
    };

    it("should return FilterElement when valid FilterElement is at index", () => {
      // Arrange
      const mockFilterElement = createMockFilterElement();
      const filterContainer: FilterContainer = [mockFilterElement];
      const index = 0;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBe(mockFilterElement);
      expect(result).toBeInstanceOf(FilterElement);
    });

    it("should return FilterElement from specific index in container with multiple elements", () => {
      // Arrange
      const mockFilterElement1 = createMockFilterElement({
        value: new ExpressionValue("name", "Name", "STATIC"),
      });
      const mockFilterElement2 = createMockFilterElement({
        value: new ExpressionValue("status", "Status", "STATIC"),
      });
      const mockFilterElement3 = createMockFilterElement({
        value: new ExpressionValue("age", "Age", "STATIC"),
      });
      const filterContainer: FilterContainer = [
        mockFilterElement1,
        mockFilterElement2,
        mockFilterElement3,
      ];

      // Act
      const result1 = getFilterElement(filterContainer, 0);
      const result2 = getFilterElement(filterContainer, 1);
      const result3 = getFilterElement(filterContainer, 2);

      // Assert
      expect(result1).toBe(mockFilterElement1);
      expect(result2).toBe(mockFilterElement2);
      expect(result3).toBe(mockFilterElement3);
    });

    it("should return FilterElement using createEmpty static method", () => {
      // Arrange
      const emptyFilterElement = FilterElement.createEmpty();
      const filterContainer: FilterContainer = [emptyFilterElement];
      const index = 0;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBe(emptyFilterElement);
      expect(result).toBeInstanceOf(FilterElement);
    });

    it("should return FilterElement created with createStaticBySlug", () => {
      // Arrange
      const staticFilterElement = FilterElement.createStaticBySlug("channel" as any);
      const filterContainer: FilterContainer = [staticFilterElement];
      const index = 0;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBe(staticFilterElement);
      expect(result).toBeInstanceOf(FilterElement);
    });

    it("should throw error when element at index is undefined", () => {
      // Arrange
      const filterContainer: FilterContainer = [];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when element at index is null", () => {
      // Arrange
      const filterContainer: FilterContainer = [null as any];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when element at index is a string", () => {
      // Arrange
      const filterContainer: FilterContainer = ["string-value" as any];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when element at index is an array", () => {
      // Arrange
      const filterContainer: FilterContainer = [["array", "value"] as any];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when element at index is an empty array", () => {
      // Arrange
      const filterContainer: FilterContainer = [[] as any];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when index is out of bounds", () => {
      // Arrange
      const mockFilterElement = createMockFilterElement();
      const filterContainer: FilterContainer = [mockFilterElement];
      const index = 5;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when index is negative and out of bounds", () => {
      // Arrange
      const mockFilterElement = createMockFilterElement();
      const filterContainer: FilterContainer = [mockFilterElement];
      const index = -1;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should return valid FilterElement when container has mixed valid and invalid types", () => {
      // Arrange
      const mockFilterElement = createMockFilterElement();
      const filterContainer: FilterContainer = [
        "string" as any,
        mockFilterElement,
        ["array"] as any,
      ];
      const index = 1;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBe(mockFilterElement);
      expect(result).toBeInstanceOf(FilterElement);
    });

    it("should handle FilterElement with all properties set", () => {
      // Arrange
      const complexFilterElement = new FilterElement(
        new ExpressionValue("category", "Category", "STATIC"),
        Condition.createEmpty(),
        false,
        undefined,
        new ExpressionValue("subcategory", "Subcategory", "DROPDOWN"),
        [],
        false,
      );
      const filterContainer: FilterContainer = [complexFilterElement];
      const index = 0;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBe(complexFilterElement);
      expect(result.value.value).toBe("category");
      expect(result.selectedAttribute?.value).toBe("subcategory");
    });

    it("should throw error when element is false boolean", () => {
      // Arrange
      const filterContainer: FilterContainer = [false as any];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when container is empty and index is 0", () => {
      // Arrange
      const filterContainer: FilterContainer = [];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should handle FilterElement at last index of large container", () => {
      // Arrange
      const filterElements: FilterElement[] = Array.from({ length: 100 }, (_, i) =>
        createMockFilterElement({
          value: new ExpressionValue(`field${i}`, `Field ${i}`, "STATIC"),
        }),
      );
      const filterContainer: FilterContainer = filterElements;
      const index = 99;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBe(filterElements[99]);
      expect(result.value.value).toBe("field99");
    });

    it("should throw error when element is an empty string", () => {
      // Arrange
      const filterContainer: FilterContainer = ["" as any];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when element is a nested array", () => {
      // Arrange
      const filterContainer: FilterContainer = [[["nested", "array"]] as any];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should handle zero index correctly", () => {
      // Arrange
      const mockFilterElement = createMockFilterElement();
      const filterContainer: FilterContainer = [mockFilterElement];
      const index = 0;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBe(mockFilterElement);
    });

    it("should throw error when accessing index beyond container length", () => {
      // Arrange
      const mockFilterElement = createMockFilterElement();
      const filterContainer: FilterContainer = [mockFilterElement];
      const index = 10;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should verify FilterElement has required methods", () => {
      // Arrange
      const mockFilterElement = createMockFilterElement();
      const filterContainer: FilterContainer = [mockFilterElement];
      const index = 0;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBeInstanceOf(FilterElement);
      expect(typeof result.isEmpty).toBe("function");
      expect(typeof result.isStatic).toBe("function");
      expect(typeof result.updateLeftOperator).toBe("function");
      expect(typeof result.updateCondition).toBe("function");
    });

    it("should handle FilterElement with loading state", () => {
      // Arrange
      const loadingFilterElement = createMockFilterElement({ loading: true });
      const filterContainer: FilterContainer = [loadingFilterElement];
      const index = 0;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBe(loadingFilterElement);
      expect(result.loading).toBe(true);
      expect(result.isLoading()).toBe(true);
    });

    it("should handle FilterElement with attribute loading", () => {
      // Arrange
      const attributeLoadingElement = createMockFilterElement({ attributeLoading: true });
      const filterContainer: FilterContainer = [attributeLoadingElement];
      const index = 0;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBe(attributeLoadingElement);
      expect(result.attributeLoading).toBe(true);
    });

    it("should handle multiple FilterElements in sequence", () => {
      // Arrange
      const element1 = createMockFilterElement({
        value: new ExpressionValue("field1", "Field 1", "STATIC"),
      });
      const element2 = createMockFilterElement({
        value: new ExpressionValue("field2", "Field 2", "STATIC"),
      });
      const element3 = createMockFilterElement({
        value: new ExpressionValue("field3", "Field 3", "STATIC"),
      });
      const filterContainer: FilterContainer = [element1, element2, element3];

      // Act
      const results = [
        getFilterElement(filterContainer, 0),
        getFilterElement(filterContainer, 1),
        getFilterElement(filterContainer, 2),
      ];

      // Assert
      expect(results[0]).toBe(element1);
      expect(results[1]).toBe(element2);
      expect(results[2]).toBe(element3);
      results.forEach(result => {
        expect(result).toBeInstanceOf(FilterElement);
      });
    });

    it("should throw error when element is string with spaces", () => {
      // Arrange
      const filterContainer: FilterContainer = ["  string with spaces  " as any];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when element is numeric string", () => {
      // Arrange
      const filterContainer: FilterContainer = ["123" as any];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should handle FilterElement with constraint property set", () => {
      // Arrange
      const elementWithConstraint = createMockFilterElement();

      elementWithConstraint.setConstraint({
        disabledSides: ["left"],
      } as any);

      const filterContainer: FilterContainer = [elementWithConstraint];
      const index = 0;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBe(elementWithConstraint);
      expect(result.constraint).toBeDefined();
    });

    it("should handle FilterElement with availableAttributesList", () => {
      // Arrange
      const elementWithAttributes = createMockFilterElement();

      elementWithAttributes.updateAvailableAttributesList([
        { slug: "attr1", label: "Attribute 1", type: "DROPDOWN" },
      ] as any);

      const filterContainer: FilterContainer = [elementWithAttributes];
      const index = 0;

      // Act
      const result = getFilterElement(filterContainer, index);

      // Assert
      expect(result).toBe(elementWithAttributes);
      expect(result.availableAttributesList).toHaveLength(1);
    });

    it("should throw error when array contains only strings", () => {
      // Arrange
      const filterContainer: FilterContainer = ["str1" as any, "str2" as any, "str3" as any];
      const index = 1;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });

    it("should throw error when array contains only arrays", () => {
      // Arrange
      const filterContainer: FilterContainer = [
        ["arr1"] as any,
        ["arr2"] as any,
        ["arr3"] as any,
      ];
      const index = 0;

      // Act & Assert
      expect(() => getFilterElement(filterContainer, index)).toThrow(
        "Unknown filter element used to create API handler",
      );
    });
  });
});