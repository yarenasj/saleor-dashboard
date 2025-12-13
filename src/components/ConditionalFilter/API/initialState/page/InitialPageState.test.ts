import {
  InitialPageState,
  InitialPageStateResponse,
} from "./InitialPageState";

// Mock UrlToken
jest.mock("@dashboard/components/ConditionalFilter/ValueProvider/UrlToken");

describe("InitialPageStateResponse", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("constructor", () => {
    it("should create instance with empty array by default", () => {
      // Arrange & Act
      const instance = new InitialPageStateResponse();

      // Assert
      expect(instance.pageTypes).toEqual([]);
    });

    it("should create instance with provided pageTypes", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog Post", value: "blog", slug: "blog-post" },
        { label: "Landing Page", value: "landing", slug: "landing-page" },
      ];

      // Act
      const instance = new InitialPageStateResponse(pageTypes);

      // Assert
      expect(instance.pageTypes).toEqual(pageTypes);
    });

    it("should create instance with single pageType", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog Post", value: "blog", slug: "blog-post" },
      ];

      // Act
      const instance = new InitialPageStateResponse(pageTypes);

      // Assert
      expect(instance.pageTypes).toEqual(pageTypes);
    });

    it("should create instance with multiple pageTypes", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog", value: "blog", slug: "blog" },
        { label: "Landing", value: "landing", slug: "landing" },
        { label: "About", value: "about", slug: "about" },
      ];

      // Act
      const instance = new InitialPageStateResponse(pageTypes);

      // Assert
      expect(instance.pageTypes).toEqual(pageTypes);
      expect(instance.pageTypes).toHaveLength(3);
    });
  });

  describe("empty static method", () => {
    it("should return instance with empty array", () => {
      // Act
      const instance = InitialPageStateResponse.empty();

      // Assert
      expect(instance).toBeInstanceOf(InitialPageStateResponse);
      expect(instance.pageTypes).toEqual([]);
    });

    it("should create new instance each time", () => {
      // Act
      const instance1 = InitialPageStateResponse.empty();
      const instance2 = InitialPageStateResponse.empty();

      // Assert
      expect(instance1).not.toBe(instance2);
      expect(instance1).toEqual(instance2);
    });
  });

  describe("filterByUrlToken", () => {
    describe("when token is not loadable", () => {
      it("should return token value as string array", () => {
        // Arrange
        const instance = InitialPageStateResponse.empty();
        const mockToken = {
          name: "pageTypes",
          value: "test-value",
          isLoadable: jest.fn(() => false),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual(["test-value"]);
        expect(mockToken.isLoadable).toHaveBeenCalled();
      });

      it("should handle empty string value for non-loadable token", () => {
        // Arrange
        const instance = InitialPageStateResponse.empty();
        const mockToken = {
          name: "pageTypes",
          value: "",
          isLoadable: jest.fn(() => false),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([""]);
      });

      it("should handle numeric string value", () => {
        // Arrange
        const instance = InitialPageStateResponse.empty();
        const mockToken = {
          name: "pageTypes",
          value: "12345",
          isLoadable: jest.fn(() => false),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual(["12345"]);
      });
    });

    describe("when token is loadable", () => {
      it("should filter pageTypes by slug", () => {
        // Arrange
        const pageTypes: any[] = [
          { label: "Blog Post", value: "blog", slug: "blog-post" },
          { label: "Landing Page", value: "landing", slug: "landing-page" },
          { label: "About Page", value: "about", slug: "about-page" },
        ];
        const instance = new InitialPageStateResponse(pageTypes);
        const mockToken = {
          name: "pageTypes",
          value: ["blog-post", "about-page"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([
          { label: "Blog Post", value: "blog", slug: "blog-post" },
          { label: "About Page", value: "about", slug: "about-page" },
        ]);
      });

      it("should return empty array when no pageTypes match", () => {
        // Arrange
        const pageTypes: any[] = [
          { label: "Blog Post", value: "blog", slug: "blog-post" },
        ];
        const instance = new InitialPageStateResponse(pageTypes);
        const mockToken = {
          name: "pageTypes",
          value: ["non-existent"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([]);
      });

      it("should filter single pageType", () => {
        // Arrange
        const pageTypes: any[] = [
          { label: "Blog Post", value: "blog", slug: "blog-post" },
          { label: "Landing Page", value: "landing", slug: "landing-page" },
        ];
        const instance = new InitialPageStateResponse(pageTypes);
        const mockToken = {
          name: "pageTypes",
          value: ["blog-post"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Blog Post", value: "blog", slug: "blog-post" }]);
      });

      it("should handle pageTypes with null slug", () => {
        // Arrange
        const pageTypes: any[] = [
          { label: "Blog Post", value: "blog", slug: "blog-post" },
          { label: "No Slug", value: "none", slug: null },
        ];
        const instance = new InitialPageStateResponse(pageTypes);
        const mockToken = {
          name: "pageTypes",
          value: ["blog-post"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Blog Post", value: "blog", slug: "blog-post" }]);
      });

      it("should handle pageTypes with undefined slug", () => {
        // Arrange
        const pageTypes: any[] = [
          { label: "Blog Post", value: "blog", slug: "blog-post" },
          { label: "No Slug", value: "none", slug: undefined },
        ];
        const instance = new InitialPageStateResponse(pageTypes);
        const mockToken = {
          name: "pageTypes",
          value: ["blog-post"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Blog Post", value: "blog", slug: "blog-post" }]);
      });

      it("should handle pageTypes with empty slug string", () => {
        // Arrange
        const pageTypes: any[] = [
          { label: "Blog Post", value: "blog", slug: "" },
          { label: "Landing Page", value: "landing", slug: "landing-page" },
        ];
        const instance = new InitialPageStateResponse(pageTypes);
        const mockToken = {
          name: "pageTypes",
          value: ["landing-page"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Landing Page", value: "landing", slug: "landing-page" }]);
      });

      it("should return empty array when token value is empty array", () => {
        // Arrange
        const pageTypes: any[] = [
          { label: "Blog Post", value: "blog", slug: "blog-post" },
        ];
        const instance = new InitialPageStateResponse(pageTypes);
        const mockToken = {
          name: "pageTypes",
          value: [],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([]);
      });
    });

    describe("when token name is unknown", () => {
      it("should return empty array for unknown token name", () => {
        // Arrange
        const instance = InitialPageStateResponse.empty();
        const mockToken = {
          name: "unknownField",
          value: ["some-value"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([]);
      });

      it("should handle unknown field with non-loadable token", () => {
        // Arrange
        const instance = InitialPageStateResponse.empty();
        const mockToken = {
          name: "unknownField",
          value: "raw-value",
          isLoadable: jest.fn(() => false),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual(["raw-value"]);
      });
    });
  });

  describe("getEntryByName private method", () => {
    it("should return pageTypes for pageTypes name", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog", value: "blog", slug: "blog" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["blog"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual(pageTypes);
    });

    it("should return empty array for unknown name", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog", value: "blog", slug: "blog" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "unknown",
        value: ["blog"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe("edge cases", () => {
    it("should handle very large arrays", () => {
      // Arrange
      const pageTypes: any[] = Array.from({ length: 100 }, (_, i) => ({
        label: `Page Type ${i}`,
        value: `pt${i}`,
        slug: `page-type-${i}`,
      }));
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["page-type-0", "page-type-50", "page-type-99"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken) as any[];

      // Assert
      expect(result).toHaveLength(3);
      expect(result[0].slug).toBe("page-type-0");
      expect(result[1].slug).toBe("page-type-50");
      expect(result[2].slug).toBe("page-type-99");
    });

    it("should handle duplicate slugs in data", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Type 1", value: "t1", slug: "duplicate" },
        { label: "Type 2", value: "t2", slug: "duplicate" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["duplicate"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toHaveLength(2);
    });

    it("should handle duplicate values in token value array", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog", value: "blog", slug: "blog" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["blog", "blog", "blog"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Blog", value: "blog", slug: "blog" }]);
    });

    it("should be case-sensitive when filtering", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog", value: "blog", slug: "Blog-Post" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["blog-post"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([]);
    });

    it("should handle special characters in slugs", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Special", value: "special", slug: "page-type_special.test" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["page-type_special.test"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual(pageTypes);
    });

    it("should handle unicode characters in slugs", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "中文页面", value: "chinese", slug: "中文页面" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["中文页面"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual(pageTypes);
    });

    it("should filter out items with null slug", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Valid", value: "valid", slug: "valid" },
        { label: "Null Slug", value: "null", slug: null },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["valid", "null"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Valid", value: "valid", slug: "valid" }]);
    });

    it("should filter out items with undefined slug", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Valid", value: "valid", slug: "valid" },
        { label: "Undefined Slug", value: "undef", slug: undefined },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["valid", "undef"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Valid", value: "valid", slug: "valid" }]);
    });

    it("should filter out items with empty string slug", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Valid", value: "valid", slug: "valid" },
        { label: "Empty Slug", value: "empty", slug: "" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["valid", ""],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Valid", value: "valid", slug: "valid" }]);
    });

    it("should handle multiple matching pageTypes", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog", value: "blog", slug: "blog" },
        { label: "News", value: "news", slug: "news" },
        { label: "FAQ", value: "faq", slug: "faq" },
        { label: "Contact", value: "contact", slug: "contact" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["blog", "news", "contact"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toHaveLength(3);
      expect(result).toEqual([
        { label: "Blog", value: "blog", slug: "blog" },
        { label: "News", value: "news", slug: "news" },
        { label: "Contact", value: "contact", slug: "contact" },
      ]);
    });

    it("should handle all pageTypes matching", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog", value: "blog", slug: "blog" },
        { label: "News", value: "news", slug: "news" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: ["blog", "news"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual(pageTypes);
    });

    it("should return empty array when token value is empty array", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog", value: "blog", slug: "blog" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);
      const mockToken = {
        name: "pageTypes",
        value: [],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe("interface compliance", () => {
    it("should implement InitialPageState interface", () => {
      // Arrange
      const instance = InitialPageStateResponse.empty();

      // Assert
      expect(instance).toHaveProperty("pageTypes");
    });

    it("should have pageTypes as array", () => {
      // Arrange
      const instance = InitialPageStateResponse.empty();

      // Assert
      expect(Array.isArray(instance.pageTypes)).toBe(true);
    });

    it("should allow assignment to InitialPageState type", () => {
      // Arrange
      const instance: InitialPageState = new InitialPageStateResponse();

      // Assert
      expect(instance.pageTypes).toEqual([]);
    });
  });

  describe("integration scenarios", () => {
    it("should handle CMS page type filtering", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog Post", value: "blog", slug: "blog-post" },
        { label: "Landing Page", value: "landing", slug: "landing-page" },
        { label: "Product Page", value: "product", slug: "product-page" },
        { label: "Category Page", value: "category", slug: "category-page" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);

      const blogToken = {
        name: "pageTypes",
        value: ["blog-post"],
        isLoadable: jest.fn(() => true),
      } as any;
      const multiToken = {
        name: "pageTypes",
        value: ["landing-page", "product-page"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const blogResult = instance.filterByUrlToken(blogToken);
      const multiResult = instance.filterByUrlToken(multiToken);

      // Assert
      expect(blogResult).toHaveLength(1);
      expect(multiResult).toHaveLength(2);
    });

    it("should handle content management filtering", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Article", value: "article", slug: "article" },
        { label: "Tutorial", value: "tutorial", slug: "tutorial" },
        { label: "Guide", value: "guide", slug: "guide" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);

      const contentToken = {
        name: "pageTypes",
        value: ["article", "guide"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(contentToken);

      // Assert
      expect(result).toEqual([
        { label: "Article", value: "article", slug: "article" },
        { label: "Guide", value: "guide", slug: "guide" },
      ]);
    });

    it("should handle mixed loadable and non-loadable tokens", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog", value: "blog", slug: "blog" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);

      const loadableToken = {
        name: "pageTypes",
        value: ["blog"],
        isLoadable: jest.fn(() => true),
      } as any;
      const nonLoadableToken = {
        name: "customField",
        value: "raw-value",
        isLoadable: jest.fn(() => false),
      } as any;

      // Act
      const loadableResult = instance.filterByUrlToken(loadableToken);
      const nonLoadableResult = instance.filterByUrlToken(nonLoadableToken);

      // Assert
      expect(loadableResult).toEqual(pageTypes);
      expect(nonLoadableResult).toEqual(["raw-value"]);
    });
  });

  describe("real-world scenarios", () => {
    it("should handle blog and news page filtering", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Blog Post", value: "blog", slug: "blog-post" },
        { label: "News Article", value: "news", slug: "news-article" },
        { label: "Press Release", value: "press", slug: "press-release" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);

      const token = {
        name: "pageTypes",
        value: ["blog-post", "news-article"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "Blog Post", value: "blog", slug: "blog-post" },
        { label: "News Article", value: "news", slug: "news-article" },
      ]);
    });

    it("should handle marketing pages filtering", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "Landing Page", value: "landing", slug: "landing" },
        { label: "Campaign Page", value: "campaign", slug: "campaign" },
        { label: "Promo Page", value: "promo", slug: "promo" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);

      const token = {
        name: "pageTypes",
        value: ["landing", "campaign"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(2);
    });

    it("should handle information pages filtering", () => {
      // Arrange
      const pageTypes: any[] = [
        { label: "About Us", value: "about", slug: "about-us" },
        { label: "Contact", value: "contact", slug: "contact-us" },
        { label: "FAQ", value: "faq", slug: "faq-page" },
        { label: "Terms", value: "terms", slug: "terms-conditions" },
      ];
      const instance = new InitialPageStateResponse(pageTypes);

      const token = {
        name: "pageTypes",
        value: ["about-us", "faq-page", "terms-conditions"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(token);

      // Assert
      expect(result).toHaveLength(3);
      expect(result).toEqual([
        { label: "About Us", value: "about", slug: "about-us" },
        { label: "FAQ", value: "faq", slug: "faq-page" },
        { label: "Terms", value: "terms", slug: "terms-conditions" },
      ]);
    });
  });
});