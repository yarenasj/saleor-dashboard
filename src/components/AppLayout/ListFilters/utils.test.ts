import { getSelectedFilterAmount } from "@dashboard/components/AppLayout/ListFilters/utils";
import type { FilterElement, IFilter } from "@dashboard/components/Filter";

describe("getSelectedFilterAmount", () => {
  it("counts only active filters that exist in data", () => {
    const menu: IFilter<string> = [
      { name: "status", active: false, multiple: true } as any,
      { name: "channel", active: false, multiple: true } as any,
      { name: "unused", active: false, multiple: true } as any,
    ];

    const data: Array<FilterElement<string>> = [
      { name: "status", active: true, multiple: true } as any,
      { name: "channel", active: false, multiple: true } as any,
    ];

    const count = getSelectedFilterAmount(menu, data);

    expect(count).toBe(1);
  });

  it("returns 0 when no matching filters are present in data", () => {
    const menu: IFilter<string> = [{ name: "missing", active: false, multiple: true } as any];
    const data: Array<FilterElement<string>> = [];

    const count = getSelectedFilterAmount(menu, data);

    expect(count).toBe(0);
  });
});
