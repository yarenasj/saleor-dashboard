import { extractQueryParams } from "./util";

describe("extractQueryParams", () => {
  it("should extract simple query parameters", () => {
    const queryString = "?name=John&age=30";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      name: "John",
      age: "30",
    });
  });

  it("should handle array parameters with indices", () => {
    const queryString = "?items[0]=apple&items[1]=banana&items[2]=orange";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      items: ["apple", "banana", "orange"],
    });
  });

  it("should handle array parameters without indices", () => {
    const queryString = "?tags[]=red&tags[]=blue&tags[]=green";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      tags: ["red", "blue", "green"],
    });
  });

  it("should handle mixed regular and array parameters", () => {
    const queryString = "?name=Product&colors[0]=red&colors[1]=blue&price=100";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      name: "Product",
      colors: ["red", "blue"],
      price: "100",
    });
  });

  it("should handle empty query string", () => {
    const queryString = "";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({});
  });

  it("should handle query string with only question mark", () => {
    const queryString = "?";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({});
  });

  it("should handle URL encoded values", () => {
    const queryString = "?message=Hello%20World&email=test%40example.com";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      message: "Hello World",
      email: "test@example.com",
    });
  });

  it("should handle parameters with empty values", () => {
    const queryString = "?name=&age=30&city=";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      name: "",
      age: "30",
      city: "",
    });
  });

  it("should handle special characters in parameter names", () => {
    const queryString = "?user-name=John&user_id=123";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      "user-name": "John",
      user_id: "123",
    });
  });

  it("should handle duplicate non-array parameters by keeping last value", () => {
    const queryString = "?name=John&name=Jane&name=Bob";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      name: "Bob",
    });
  });

  it("should handle complex nested array indices", () => {
    const queryString = "?data[0]=first&data[5]=sixth&data[10]=eleventh";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      data: ["first", "sixth", "eleventh"],
    });
  });

  it("should handle parameters with equals sign in value", () => {
    const queryString = "?equation=x=5&formula=y=2x+3";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      equation: "x=5",
      formula: "y=2x 3",
    });
  });

  it("should handle boolean-like string values", () => {
    const queryString = "?active=true&deleted=false";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      active: "true",
      deleted: "false",
    });
  });

  it("should handle numeric string values", () => {
    const queryString = "?count=42&price=19.99&percentage=75.5";

    const result = extractQueryParams(queryString);

    expect(result).toEqual({
      count: "42",
      price: "19.99",
      percentage: "75.5",
    });
  });
});
