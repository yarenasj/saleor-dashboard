import { FilterElement, IFilter } from "@dashboard/components/Filter";

import { getSelectedFilterAmount } from "./utils";

describe("getSelectedFilterAmount", () => {
  describe("basic functionality", () => {
    it("should return 0 when no filters are active", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
        { name: "filter2" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: false } as any,
        { name: "filter2", active: false } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(0);
    });

    it("should return 1 when one filter is active", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
        { name: "filter2" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: true } as any,
        { name: "filter2", active: false } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(1);
    });

    it("should return 2 when two filters are active", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
        { name: "filter2" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: true } as any,
        { name: "filter2", active: true } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(2);
    });

    it("should return correct count with multiple active filters", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
        { name: "filter2" } as any,
        { name: "filter3" } as any,
        { name: "filter4" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: true } as any,
        { name: "filter2", active: false } as any,
        { name: "filter3", active: true } as any,
        { name: "filter4", active: true } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(3);
    });
  });

  describe("with empty arrays", () => {
    it("should return 0 when menu is empty", () => {
      // Arrange
      const menu: IFilter<string> = [];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: true } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(0);
    });

    it("should return 0 when data is empty", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
      ];
      const data: Array<FilterElement<string>> = [];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(0);
    });

    it("should return 0 when both arrays are empty", () => {
      // Arrange
      const menu: IFilter<string> = [];
      const data: Array<FilterElement<string>> = [];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(0);
    });
  });

  describe("with mismatched filters", () => {
    it("should return 0 when menu filters are not in data", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
        { name: "filter2" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter3", active: true } as any,
        { name: "filter4", active: true } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(0);
    });

    it("should count only matching filters", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
        { name: "filter2" } as any,
        { name: "filter3" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: true } as any,
        { name: "filter2", active: false } as any,
        { name: "filter4", active: true } as any, // Not in menu
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(1);
    });

    it("should ignore menu items without matching data", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
        { name: "filter2" } as any,
        { name: "filter3" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: true } as any,
        { name: "filter3", active: true } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(2);
    });
  });

  describe("with typed filter keys", () => {
    it("should work with specific string literal types", () => {
      // Arrange
      type FilterKeys = "status" | "category" | "price";
      
      const menu: IFilter<FilterKeys> = [
        { name: "status" } as any,
        { name: "category" } as any,
        { name: "price" } as any,
      ];
      const data: Array<FilterElement<FilterKeys>> = [
        { name: "status", active: true } as any,
        { name: "category", active: true } as any,
        { name: "price", active: false } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(2);
    });

    it("should handle complex filter names", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "product.category" } as any,
        { name: "order.status" } as any,
        { name: "customer.country" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "product.category", active: true } as any,
        { name: "order.status", active: false } as any,
        { name: "customer.country", active: true } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(2);
    });
  });

  describe("edge cases", () => {
    it("should handle single filter in menu", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: true } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(1);
    });

    it("should handle single inactive filter", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: false } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(0);
    });

    it("should handle large number of filters", () => {
      // Arrange
      const menu: IFilter<string> = Array.from({ length: 100 }, (_, i) => ({
        name: `filter${i}`,
      } as any));
      const data: Array<FilterElement<string>> = Array.from({ length: 100 }, (_, i) => ({
        name: `filter${i}`,
        active: i % 2 === 0, // Every other filter is active
      } as any));

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(50);
    });

    it("should handle duplicate names in menu", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
        { name: "filter1" } as any,
        { name: "filter2" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: true } as any,
        { name: "filter2", active: false } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(2); // Counts both menu items with "filter1"
    });

    it("should handle duplicate names in data", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
        { name: "filter2" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: true } as any,
        { name: "filter1", active: false } as any, // Duplicate
        { name: "filter2", active: true } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(2); // Uses first match (active: true)
    });

    it("should handle filters with special characters in names", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter-1" } as any,
        { name: "filter_2" } as any,
        { name: "filter.3" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter-1", active: true } as any,
        { name: "filter_2", active: true } as any,
        { name: "filter.3", active: false } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(2);
    });

    it("should handle filters with empty string names", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "" } as any,
        { name: "filter1" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "", active: true } as any,
        { name: "filter1", active: true } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(2);
    });

    it("should handle filters with numeric-like string names", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "123" } as any,
        { name: "456" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "123", active: true } as any,
        { name: "456", active: false } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(1);
    });
  });

  describe("active property variations", () => {
    it("should count only explicitly true active values", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
        { name: "filter2" } as any,
        { name: "filter3" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: true } as any,
        { name: "filter2", active: false } as any,
        { name: "filter3", active: undefined } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(1);
    });

    it("should handle all filters active", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "filter1" } as any,
        { name: "filter2" } as any,
        { name: "filter3" } as any,
        { name: "filter4" } as any,
        { name: "filter5" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "filter1", active: true } as any,
        { name: "filter2", active: true } as any,
        { name: "filter3", active: true } as any,
        { name: "filter4", active: true } as any,
        { name: "filter5", active: true } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(5);
    });
  });

  describe("real-world scenarios", () => {
    it("should handle product filters scenario", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "status" } as any,
        { name: "category" } as any,
        { name: "price" } as any,
        { name: "availability" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "status", active: true } as any,
        { name: "category", active: false } as any,
        { name: "price", active: true } as any,
        { name: "availability", active: false } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(2);
    });

    it("should handle order filters scenario", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "orderStatus" } as any,
        { name: "paymentStatus" } as any,
        { name: "dateRange" } as any,
        { name: "customer" } as any,
        { name: "channel" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "orderStatus", active: true } as any,
        { name: "paymentStatus", active: true } as any,
        { name: "dateRange", active: true } as any,
        { name: "customer", active: false } as any,
        { name: "channel", active: false } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(3);
    });

    it("should handle collection filters scenario", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "published" } as any,
        { name: "channel" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "published", active: true } as any,
        { name: "channel", active: true } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(2);
    });

    it("should handle customer filters scenario with no active filters", () => {
      // Arrange
      const menu: IFilter<string> = [
        { name: "country" } as any,
        { name: "joinDate" } as any,
        { name: "numberOfOrders" } as any,
      ];
      const data: Array<FilterElement<string>> = [
        { name: "country", active: false } as any,
        { name: "joinDate", active: false } as any,
        { name: "numberOfOrders", active: false } as any,
      ];

      // Act
      const result = getSelectedFilterAmount(menu, data);

      // Assert
      expect(result).toBe(0);
    });
  });
});