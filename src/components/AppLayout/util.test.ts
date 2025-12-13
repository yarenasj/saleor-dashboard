import { extractQueryParams } from "./util";

describe("extractQueryParams", () => {
  describe("basic functionality", () => {
    it("should return empty object for empty string", () => {
      // Arrange
      const queryString = "";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({});
    });

    it("should parse single query parameter", () => {
      // Arrange
      const queryString = "key=value";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({ key: "value" });
    });

    it("should parse multiple query parameters", () => {
      // Arrange
      const queryString = "key1=value1&key2=value2";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        key1: "value1",
        key2: "value2",
      });
    });

    it("should parse query parameters with question mark prefix", () => {
      // Arrange
      const queryString = "?key1=value1&key2=value2";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        key1: "value1",
        key2: "value2",
      });
    });

    it("should handle parameters without values", () => {
      // Arrange
      const queryString = "key1&key2=value2";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        key1: "",
        key2: "value2",
      });
    });

    it("should handle parameters with empty values", () => {
      // Arrange
      const queryString = "key1=&key2=value2";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        key1: "",
        key2: "value2",
      });
    });
  });

  describe("array parameters", () => {
    it("should parse array parameter with indexed notation", () => {
      // Arrange
      const queryString = "items[0]=first&items[1]=second";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        items: ["first", "second"],
      });
    });

    it("should parse array parameter with empty bracket notation", () => {
      // Arrange
      const queryString = "items[]=first&items[]=second";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        items: ["first", "second"],
      });
    });

    it("should parse array parameter with mixed bracket notations", () => {
      // Arrange
      const queryString = "items[0]=first&items[]=second&items[2]=third";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        items: ["first", "second", "third"],
      });
    });

    it("should parse single array element", () => {
      // Arrange
      const queryString = "items[0]=single";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        items: ["single"],
      });
    });

    it("should handle multiple different arrays", () => {
      // Arrange
      const queryString = "colors[0]=red&colors[1]=blue&sizes[0]=small&sizes[1]=large";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        colors: ["red", "blue"],
        sizes: ["small", "large"],
      });
    });

    it("should preserve order of array elements", () => {
      // Arrange
      const queryString = "items[2]=third&items[0]=first&items[1]=second";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        items: ["third", "first", "second"],
      });
    });

    it("should handle array with non-sequential indices", () => {
      // Arrange
      const queryString = "items[0]=first&items[5]=second&items[10]=third";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        items: ["first", "second", "third"],
      });
    });

    it("should handle array with large indices", () => {
      // Arrange
      const queryString = "items[999]=value";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        items: ["value"],
      });
    });
  });

  describe("mixed parameters", () => {
    it("should handle mix of regular and array parameters", () => {
      // Arrange
      const queryString = "name=John&items[0]=apple&items[1]=banana&age=30";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        name: "John",
        items: ["apple", "banana"],
        age: "30",
      });
    });

    it("should handle complex mix with multiple arrays", () => {
      // Arrange
      const queryString =
        "id=123&tags[0]=tech&tags[1]=news&categories[]=sports&categories[]=music&status=active";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        id: "123",
        tags: ["tech", "news"],
        categories: ["sports", "music"],
        status: "active",
      });
    });
  });

  describe("special characters and encoding", () => {
    it("should handle URL encoded values", () => {
      // Arrange
      const queryString = "name=John%20Doe&city=New%20York";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        name: "John Doe",
        city: "New York",
      });
    });

    it("should handle special characters in values", () => {
      // Arrange
      const queryString = "email=test%40example.com&url=https%3A%2F%2Fexample.com";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        email: "test@example.com",
        url: "https://example.com",
      });
    });

    it("should handle plus signs as spaces", () => {
      // Arrange
      const queryString = "name=John+Doe&message=Hello+World";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        name: "John Doe",
        message: "Hello World",
      });
    });

    it("should handle equals sign in value", () => {
      // Arrange
      const queryString = "equation=x%3D5";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        equation: "x=5",
      });
    });

    it("should handle ampersand in encoded value", () => {
      // Arrange
      const queryString = "text=foo%26bar";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        text: "foo&bar",
      });
    });

    it("should handle unicode characters", () => {
      // Arrange
      const queryString = "name=%E4%B8%AD%E6%96%87&emoji=%F0%9F%98%80";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        name: "中文",
        emoji: "😀",
      });
    });
  });

  describe("edge cases", () => {
    it("should handle duplicate non-array keys (last value wins)", () => {
      // Arrange
      const queryString = "key=first&key=second&key=third";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        key: "third",
      });
    });

    it("should handle keys with dots", () => {
      // Arrange
      const queryString = "user.name=John&user.age=30";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        "user.name": "John",
        "user.age": "30",
      });
    });

    it("should handle keys with hyphens", () => {
      // Arrange
      const queryString = "first-name=John&last-name=Doe";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        "first-name": "John",
        "last-name": "Doe",
      });
    });

    it("should handle keys with underscores", () => {
      // Arrange
      const queryString = "first_name=John&last_name=Doe";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        first_name: "John",
        last_name: "Doe",
      });
    });

    it("should handle numeric keys", () => {
      // Arrange
      const queryString = "123=value1&456=value2";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        "123": "value1",
        "456": "value2",
      });
    });

    it("should handle very long values", () => {
      // Arrange
      const longValue = "a".repeat(1000);
      const queryString = `key=${longValue}`;

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        key: longValue,
      });
    });

    it("should handle many parameters", () => {
      // Arrange
      const params = Array.from({ length: 50 }, (_, i) => `key${i}=value${i}`);
      const queryString = params.join("&");

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(Object.keys(result)).toHaveLength(50);
      expect(result).toHaveProperty("key0", "value0");
      expect(result).toHaveProperty("key49", "value49");
    });

    it("should handle empty array brackets with no content", () => {
      // Arrange
      const queryString = "items[]=";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        items: [""],
      });
    });

    it("should handle malformed brackets in key", () => {
      // Arrange
      const queryString = "items[=value&other]=test";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      // URLSearchParams will parse these as regular keys
      expect(result).toBeDefined();
    });

    it("should handle nested array notation (treated as regular key)", () => {
      // Arrange
      const queryString = "items[0][name]=test";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      // Only single-level array notation is supported
      expect(result).toEqual({
        "items[0][name]": "test",
      });
    });
  });

  describe("real-world scenarios", () => {
    it("should parse product filter query string", () => {
      // Arrange
      const queryString =
        "?category=electronics&priceMin=100&priceMax=500&brands[0]=apple&brands[1]=samsung&inStock=true";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        category: "electronics",
        priceMin: "100",
        priceMax: "500",
        brands: ["apple", "samsung"],
        inStock: "true",
      });
    });

    it("should parse search query with filters", () => {
      // Arrange
      const queryString = "q=laptop&sort=price&order=asc&filters[]=new&filters[]=discounted";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        q: "laptop",
        sort: "price",
        order: "asc",
        filters: ["new", "discounted"],
      });
    });

    it("should parse pagination with filters", () => {
      // Arrange
      const queryString = "page=2&limit=20&tags[0]=tech&tags[1]=news&author=john";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        page: "2",
        limit: "20",
        tags: ["tech", "news"],
        author: "john",
      });
    });

    it("should parse order query string", () => {
      // Arrange
      const queryString =
        "orderId=12345&status=pending&items[0]=product1&items[1]=product2&items[2]=product3";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        orderId: "12345",
        status: "pending",
        items: ["product1", "product2", "product3"],
      });
    });

    it("should parse collection filters", () => {
      // Arrange
      const queryString = "published=true&channel=default&query=summer";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        published: "true",
        channel: "default",
        query: "summer",
      });
    });

    it("should parse complex dashboard filters", () => {
      // Arrange
      const queryString =
        "tab=all&status[]=active&status[]=pending&dateFrom=2024-01-01&dateTo=2024-12-31&search=test";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        tab: "all",
        status: ["active", "pending"],
        dateFrom: "2024-01-01",
        dateTo: "2024-12-31",
        search: "test",
      });
    });
  });

  describe("boundary conditions", () => {
    it("should handle only question mark", () => {
      // Arrange
      const queryString = "?";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({});
    });

    it("should handle only ampersands", () => {
      // Arrange
      const queryString = "&&&";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({});
    });

    it("should handle trailing ampersand", () => {
      // Arrange
      const queryString = "key=value&";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        key: "value",
      });
    });

    it("should handle leading ampersand", () => {
      // Arrange
      const queryString = "&key=value";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        key: "value",
      });
    });

    it("should handle multiple consecutive ampersands", () => {
      // Arrange
      const queryString = "key1=value1&&&key2=value2";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        key1: "value1",
        key2: "value2",
      });
    });

    it("should handle array parameter with zero index only", () => {
      // Arrange
      const queryString = "items[0]=first";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        items: ["first"],
      });
    });

    it("should handle mixed case parameter names", () => {
      // Arrange
      const queryString = "userId=123&UserName=John&USERNAME=JOHN";

      // Act
      const result = extractQueryParams(queryString);

      // Assert
      expect(result).toEqual({
        userId: "123",
        UserName: "John",
        USERNAME: "JOHN",
      });
    });
  });
});