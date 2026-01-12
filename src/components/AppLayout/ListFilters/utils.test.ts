import { FilterElement, IFilter } from "@dashboard/components/Filter";

import { getSelectedFilterAmount } from "./utils";

describe("getSelectedFilterAmount", () => {
  it("should return 0 when no filters are active", () => {
    const menu: IFilter<string> = [
      { name: "status", active: false, multiple: false, value: [] } as any,
      { name: "category", active: false, multiple: false, value: [] } as any,
    ];
    const data: Array<FilterElement<string>> = [
      { name: "status", label: "Status", active: false, multiple: false, value: [] } as any,
      { name: "category", label: "Category", active: false, multiple: false, value: [] } as any,
    ];

    const result = getSelectedFilterAmount(menu, data);

    expect(result).toBe(0);
  });

  it("should count active filters correctly", () => {
    const menu: IFilter<string> = [
      { name: "status", active: true, multiple: false, value: ["active"] } as any,
      { name: "category", active: false, multiple: false, value: [] } as any,
      { name: "price", active: true, multiple: false, value: ["10"] } as any,
    ];
    const data: Array<FilterElement<string>> = [
      { name: "status", label: "Status", active: true, multiple: false, value: ["active"] } as any,
      { name: "category", label: "Category", active: false, multiple: false, value: [] } as any,
      { name: "price", label: "Price", active: true, multiple: false, value: ["10"] } as any,
    ];

    const result = getSelectedFilterAmount(menu, data);

    expect(result).toBe(2);
  });

  it("should ignore menu items not present in data", () => {
    const menu: IFilter<string> = [
      { name: "status", active: true, multiple: false, value: ["active"] } as any,
      { name: "nonexistent", active: true, multiple: false, value: ["test"] } as any,
    ];
    const data: Array<FilterElement<string>> = [
      { name: "status", label: "Status", active: true, multiple: false, value: ["active"] } as any,
    ];

    const result = getSelectedFilterAmount(menu, data);

    expect(result).toBe(1);
  });

  it("should handle empty menu", () => {
    const menu: IFilter<string> = [];
    const data: Array<FilterElement<string>> = [
      { name: "status", label: "Status", active: true, multiple: false, value: ["active"] } as any,
    ];

    const result = getSelectedFilterAmount(menu, data);

    expect(result).toBe(0);
  });

  it("should handle empty data", () => {
    const menu: IFilter<string> = [
      { name: "status", active: true, multiple: false, value: ["active"] } as any,
    ];
    const data: Array<FilterElement<string>> = [];

    const result = getSelectedFilterAmount(menu, data);

    expect(result).toBe(0);
  });

  it("should only count filters that are active in data", () => {
    const menu: IFilter<string> = [
      { name: "status", active: true, multiple: false, value: ["active"] } as any,
      { name: "category", active: true, multiple: false, value: ["electronics"] } as any,
    ];
    const data: Array<FilterElement<string>> = [
      { name: "status", label: "Status", active: true, multiple: false, value: ["active"] } as any,
      { name: "category", label: "Category", active: false, multiple: false, value: [] } as any,
    ];

    const result = getSelectedFilterAmount(menu, data);

    expect(result).toBe(1);
  });

  it("should handle multiple filters with same name", () => {
    const menu: IFilter<string> = [
      { name: "tag", active: true, multiple: true, value: ["tag1", "tag2"] } as any,
      { name: "status", active: true, multiple: false, value: ["active"] } as any,
    ];
    const data: Array<FilterElement<string>> = [
      { name: "tag", label: "Tag", active: true, multiple: true, value: ["tag1", "tag2"] } as any,
      { name: "status", label: "Status", active: true, multiple: false, value: ["active"] } as any,
    ];

    const result = getSelectedFilterAmount(menu, data);

    expect(result).toBe(2);
  });

  it("should work with generic type parameter", () => {
    type CustomFilterKeys = "customFilter1" | "customFilter2";

    const menu: IFilter<CustomFilterKeys> = [
      { name: "customFilter1", active: true, multiple: false, value: ["value1"] } as any,
    ];
    const data: Array<FilterElement<CustomFilterKeys>> = [
      { name: "customFilter1", label: "Custom Filter 1", active: true, multiple: false, value: ["value1"] } as any,
    ];

    const result = getSelectedFilterAmount<CustomFilterKeys>(menu, data);

    expect(result).toBe(1);
  });
});
