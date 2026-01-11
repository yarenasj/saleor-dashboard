import { getFilterElement } from "@dashboard/components/ConditionalFilter/API/utils";

describe("getFilterElement", () => {
  it("returns the filter element when value at index is an object", () => {
    const element = { name: "status" } as any;
    const container: any = [element];

    const result = getFilterElement(container, 0);

    expect(result).toBe(element);
  });

  it("throws when the value at index is missing", () => {
    const container: any[] = [];

    expect(() => getFilterElement(container as any, 0)).toThrow(
      "Unknown filter element used to create API handler",
    );
  });

  it("throws when the value at index is a string or an array", () => {
    expect(() => getFilterElement(["foo"] as any, 0)).toThrow();
    expect(() => getFilterElement([["foo"]] as any, 0)).toThrow();
  });
});
