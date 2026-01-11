import { extractQueryParams } from "@dashboard/components/AppLayout/util";

describe("extractQueryParams", () => {
  it("parses simple key-value pairs", () => {
    const result = extractQueryParams("foo=bar&baz=qux");

    expect(result).toEqual({ foo: "bar", baz: "qux" });
  });

  it("groups array-style params into arrays", () => {
    const result = extractQueryParams("filters[0]=a&filters[1]=b");

    expect(result).toEqual({ filters: ["a", "b"] });
  });

  it("handles mixed scalar and array params", () => {
    const result = extractQueryParams("foo=bar&filters[0]=a&filters[1]=b&filters[2]=c");

    expect(result).toEqual({ foo: "bar", filters: ["a", "b", "c"] });
  });

  it("preserves insertion order for array-style keys", () => {
    const result = extractQueryParams("items[1]=b&items[0]=a");

    expect(result).toEqual({ items: ["b", "a"] });
  });
});
