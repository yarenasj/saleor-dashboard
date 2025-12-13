import {
  InitialAttributesState,
  InitialAttributesStateResponse,
} from "./InitialAttributesState";

// Mock UrlToken
jest.mock("../../../ValueProvider/UrlToken");

describe("InitialAttributesStateResponse", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("constructor", () => {
    it("should create instance with all empty arrays by default", () => {
      // Arrange & Act
      const instance = new InitialAttributesStateResponse();

      // Assert
      expect(instance.channels).toEqual([]);
      expect(instance.attributeTypes).toEqual([]);
      expect(instance.filterableInStorefront).toEqual([]);
      expect(instance.isVariantOnly).toEqual([]);
      expect(instance.valueRequired).toEqual([]);
      expect(instance.visibleInStorefront).toEqual([]);
    });

    it("should create instance with provided channels", () => {
      // Arrange
      const channels: any[] = [
        { label: "Channel 1", value: "ch1", slug: "channel-1" },
      ];

      // Act
      const instance = new InitialAttributesStateResponse(channels);

      // Assert
      expect(instance.channels).toEqual(channels);
      expect(instance.attributeTypes).toEqual([]);
    });

    it("should create instance with all parameters provided", () => {
      // Arrange
      const channels: any[] = [{ label: "Channel 1", value: "ch1", slug: "channel-1" }];
      const attributeTypes: any[] = [{ label: "Text", value: "text", slug: "text" }];
      const filterableInStorefront: any[] = [{ label: "Yes", value: "yes", slug: "yes" }];
      const isVariantOnly: any[] = [{ label: "No", value: "no", slug: "no" }];
      const valueRequired: any[] = [{ label: "Required", value: "req", slug: "req" }];
      const visibleInStorefront: any[] = [{ label: "Visible", value: "vis", slug: "vis" }];

      // Act
      const instance = new InitialAttributesStateResponse(
        channels,
        attributeTypes,
        filterableInStorefront,
        isVariantOnly,
        valueRequired,
        visibleInStorefront,
      );

      // Assert
      expect(instance.channels).toEqual(channels);
      expect(instance.attributeTypes).toEqual(attributeTypes);
      expect(instance.filterableInStorefront).toEqual(filterableInStorefront);
      expect(instance.isVariantOnly).toEqual(isVariantOnly);
      expect(instance.valueRequired).toEqual(valueRequired);
      expect(instance.visibleInStorefront).toEqual(visibleInStorefront);
    });

    it("should create instance with partial parameters", () => {
      // Arrange
      const channels: any[] = [{ label: "Channel 1", value: "ch1", slug: "channel-1" }];
      const attributeTypes: any[] = [{ label: "Text", value: "text", slug: "text" }];

      // Act
      const instance = new InitialAttributesStateResponse(channels, attributeTypes);

      // Assert
      expect(instance.channels).toEqual(channels);
      expect(instance.attributeTypes).toEqual(attributeTypes);
      expect(instance.filterableInStorefront).toEqual([]);
      expect(instance.isVariantOnly).toEqual([]);
      expect(instance.valueRequired).toEqual([]);
      expect(instance.visibleInStorefront).toEqual([]);
    });
  });

  describe("empty static method", () => {
    it("should return instance with all empty arrays", () => {
      // Act
      const instance = InitialAttributesStateResponse.empty();

      // Assert
      expect(instance).toBeInstanceOf(InitialAttributesStateResponse);
      expect(instance.channels).toEqual([]);
      expect(instance.attributeTypes).toEqual([]);
      expect(instance.filterableInStorefront).toEqual([]);
      expect(instance.isVariantOnly).toEqual([]);
      expect(instance.valueRequired).toEqual([]);
      expect(instance.visibleInStorefront).toEqual([]);
    });

    it("should create new instance each time", () => {
      // Act
      const instance1 = InitialAttributesStateResponse.empty();
      const instance2 = InitialAttributesStateResponse.empty();

      // Assert
      expect(instance1).not.toBe(instance2);
      expect(instance1).toEqual(instance2);
    });
  });

  describe("filterByUrlToken", () => {
    describe("when token is not loadable", () => {
      it("should return token value as string array", () => {
        // Arrange
        const instance = InitialAttributesStateResponse.empty();
        const mockToken = {
          name: "channel",
          value: "test-value",
          isLoadable: jest.fn(() => false),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual(["test-value"]);
        expect(mockToken.isLoadable).toHaveBeenCalled();
      });

      it("should return array with single value for non-loadable token", () => {
        // Arrange
        const instance = InitialAttributesStateResponse.empty();
        const mockToken = {
          name: "attributeType",
          value: "dropdown",
          isLoadable: jest.fn(() => false),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual(["dropdown"]);
      });

      it("should handle empty string value", () => {
        // Arrange
        const instance = InitialAttributesStateResponse.empty();
        const mockToken = {
          name: "channel",
          value: "",
          isLoadable: jest.fn(() => false),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([""]);
      });
    });

    describe("when token is loadable - channel", () => {
      it("should filter channels by slug", () => {
        // Arrange
        const channels: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: "channel-2" },
          { label: "Channel 3", value: "ch3", slug: "channel-3" },
        ];
        const instance = new InitialAttributesStateResponse(channels);
        const mockToken = {
          name: "channel",
          value: ["channel-1", "channel-3"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 3", value: "ch3", slug: "channel-3" },
        ]);
      });

      it("should return empty array when no channels match", () => {
        // Arrange
        const channels: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
        ];
        const instance = new InitialAttributesStateResponse(channels);
        const mockToken = {
          name: "channel",
          value: ["non-existent"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([]);
      });

      it("should handle channels with null slug", () => {
        // Arrange
        const channels: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: null },
        ];
        const instance = new InitialAttributesStateResponse(channels);
        const mockToken = {
          name: "channel",
          value: ["channel-1"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Channel 1", value: "ch1", slug: "channel-1" }]);
      });

      it("should handle channels with undefined slug", () => {
        // Arrange
        const channels: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: undefined },
        ];
        const instance = new InitialAttributesStateResponse(channels);
        const mockToken = {
          name: "channel",
          value: ["channel-1"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Channel 1", value: "ch1", slug: "channel-1" }]);
      });
    });

    describe("when token is loadable - attributeType", () => {
      it("should filter attributeTypes by slug", () => {
        // Arrange
        const attributeTypes: any[] = [
          { label: "Text", value: "text", slug: "text" },
          { label: "Dropdown", value: "dropdown", slug: "dropdown" },
          { label: "Multiselect", value: "multi", slug: "multi" },
        ];
        const instance = new InitialAttributesStateResponse([], attributeTypes);
        const mockToken = {
          name: "attributeType",
          value: ["text", "dropdown"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([
          { label: "Text", value: "text", slug: "text" },
          { label: "Dropdown", value: "dropdown", slug: "dropdown" },
        ]);
      });
    });

    describe("when token is loadable - filterableInStorefront", () => {
      it("should filter filterableInStorefront by slug", () => {
        // Arrange
        const filterableInStorefront: any[] = [
          { label: "Yes", value: "yes", slug: "yes" },
          { label: "No", value: "no", slug: "no" },
        ];
        const instance = new InitialAttributesStateResponse([], [], filterableInStorefront);
        const mockToken = {
          name: "filterableInStorefront",
          value: ["yes"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Yes", value: "yes", slug: "yes" }]);
      });
    });

    describe("when token is loadable - isVariantOnly", () => {
      it("should filter isVariantOnly by slug", () => {
        // Arrange
        const isVariantOnly: any[] = [
          { label: "Yes", value: "yes", slug: "yes" },
          { label: "No", value: "no", slug: "no" },
        ];
        const instance = new InitialAttributesStateResponse([], [], [], isVariantOnly);
        const mockToken = {
          name: "isVariantOnly",
          value: ["no"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "No", value: "no", slug: "no" }]);
      });
    });

    describe("when token is loadable - valueRequired", () => {
      it("should filter valueRequired by slug", () => {
        // Arrange
        const valueRequired: any[] = [
          { label: "Required", value: "req", slug: "req" },
          { label: "Optional", value: "opt", slug: "opt" },
        ];
        const instance = new InitialAttributesStateResponse([], [], [], [], valueRequired);
        const mockToken = {
          name: "valueRequired",
          value: ["req"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Required", value: "req", slug: "req" }]);
      });
    });

    describe("when token is loadable - visibleInStorefront", () => {
      it("should filter visibleInStorefront by slug", () => {
        // Arrange
        const visibleInStorefront: any[] = [
          { label: "Visible", value: "vis", slug: "vis" },
          { label: "Hidden", value: "hid", slug: "hid" },
        ];
        const instance = new InitialAttributesStateResponse(
          [],
          [],
          [],
          [],
          [],
          visibleInStorefront,
        );
        const mockToken = {
          name: "visibleInStorefront",
          value: ["vis"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Visible", value: "vis", slug: "vis" }]);
      });
    });

    describe("when token name is unknown", () => {
      it("should return empty array for unknown token name", () => {
        // Arrange
        const instance = InitialAttributesStateResponse.empty();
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
        const instance = InitialAttributesStateResponse.empty();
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

    describe("filtering edge cases", () => {
      it("should filter multiple matching items", () => {
        // Arrange
        const channels: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: "channel-2" },
          { label: "Channel 3", value: "ch3", slug: "channel-3" },
          { label: "Channel 4", value: "ch4", slug: "channel-4" },
        ];
        const instance = new InitialAttributesStateResponse(channels);
        const mockToken = {
          name: "channel",
          value: ["channel-1", "channel-2", "channel-4"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toHaveLength(3);
        expect(result).toEqual([
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: "channel-2" },
          { label: "Channel 4", value: "ch4", slug: "channel-4" },
        ]);
      });

      it("should return empty array when token value is empty array", () => {
        // Arrange
        const channels: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
        ];
        const instance = new InitialAttributesStateResponse(channels);
        const mockToken = {
          name: "channel",
          value: [],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([]);
      });

      it("should filter out items without slug", () => {
        // Arrange
        const channels: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: null },
          { label: "Channel 3", value: "ch3", slug: "channel-3" },
        ];
        const instance = new InitialAttributesStateResponse(channels);
        const mockToken = {
          name: "channel",
          value: ["channel-1", "channel-3"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 3", value: "ch3", slug: "channel-3" },
        ]);
      });

      it("should handle empty slug strings", () => {
        // Arrange
        const channels: any[] = [
          { label: "Channel 1", value: "ch1", slug: "" },
          { label: "Channel 2", value: "ch2", slug: "channel-2" },
        ];
        const instance = new InitialAttributesStateResponse(channels);
        const mockToken = {
          name: "channel",
          value: ["channel-2"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Channel 2", value: "ch2", slug: "channel-2" }]);
      });
    });
  });

  describe("getEntryByName private method", () => {
    it("should return correct entry for each known field name", () => {
      // Arrange
      const channels: any[] = [{ label: "Ch", value: "ch", slug: "ch" }];
      const attributeTypes: any[] = [{ label: "Type", value: "t", slug: "t" }];
      const filterableInStorefront: any[] = [{ label: "Filter", value: "f", slug: "f" }];
      const isVariantOnly: any[] = [{ label: "Var", value: "v", slug: "v" }];
      const valueRequired: any[] = [{ label: "Req", value: "r", slug: "r" }];
      const visibleInStorefront: any[] = [{ label: "Vis", value: "vi", slug: "vi" }];

      const instance = new InitialAttributesStateResponse(
        channels,
        attributeTypes,
        filterableInStorefront,
        isVariantOnly,
        valueRequired,
        visibleInStorefront,
      );

      // Test through filterByUrlToken since getEntryByName is private
      const channelToken = {
        name: "channel",
        value: ["ch"],
        isLoadable: jest.fn(() => true),
      } as any;
      const attributeTypeToken = {
        name: "attributeType",
        value: ["t"],
        isLoadable: jest.fn(() => true),
      } as any;
      const filterableToken = {
        name: "filterableInStorefront",
        value: ["f"],
        isLoadable: jest.fn(() => true),
      } as any;
      const variantToken = {
        name: "isVariantOnly",
        value: ["v"],
        isLoadable: jest.fn(() => true),
      } as any;
      const requiredToken = {
        name: "valueRequired",
        value: ["r"],
        isLoadable: jest.fn(() => true),
      } as any;
      const visibleToken = {
        name: "visibleInStorefront",
        value: ["vi"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act & Assert
      expect(instance.filterByUrlToken(channelToken)).toEqual(channels);
      expect(instance.filterByUrlToken(attributeTypeToken)).toEqual(attributeTypes);
      expect(instance.filterByUrlToken(filterableToken)).toEqual(filterableInStorefront);
      expect(instance.filterByUrlToken(variantToken)).toEqual(isVariantOnly);
      expect(instance.filterByUrlToken(requiredToken)).toEqual(valueRequired);
      expect(instance.filterByUrlToken(visibleToken)).toEqual(visibleInStorefront);
    });
  });

  describe("integration scenarios", () => {
    it("should handle complex filtering scenario", () => {
      // Arrange
      const channels: any[] = [
        { label: "Default", value: "def", slug: "default" },
        { label: "Mobile", value: "mob", slug: "mobile" },
        { label: "Web", value: "web", slug: "web" },
      ];
      const attributeTypes: any[] = [
        { label: "Text", value: "text", slug: "text" },
        { label: "Dropdown", value: "drop", slug: "dropdown" },
      ];
      const instance = new InitialAttributesStateResponse(channels, attributeTypes);

      const channelToken = {
        name: "channel",
        value: ["default", "mobile"],
        isLoadable: jest.fn(() => true),
      } as any;
      const attributeToken = {
        name: "attributeType",
        value: ["text"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const channelResult = instance.filterByUrlToken(channelToken);
      const attributeResult = instance.filterByUrlToken(attributeToken);

      // Assert
      expect(channelResult).toHaveLength(2);
      expect(attributeResult).toHaveLength(1);
    });

    it("should handle filtering all attribute filter types", () => {
      // Arrange
      const instance = new InitialAttributesStateResponse(
        [{ label: "Channel", value: "ch", slug: "ch" }],
        [{ label: "Type", value: "t", slug: "t" }],
        [{ label: "Filterable", value: "f", slug: "f" }],
        [{ label: "Variant", value: "v", slug: "v" }],
        [{ label: "Required", value: "r", slug: "r" }],
        [{ label: "Visible", value: "vi", slug: "vi" }],
      );

      const tokens = [
        { name: "channel", value: ["ch"], isLoadable: jest.fn(() => true) },
        { name: "attributeType", value: ["t"], isLoadable: jest.fn(() => true) },
        { name: "filterableInStorefront", value: ["f"], isLoadable: jest.fn(() => true) },
        { name: "isVariantOnly", value: ["v"], isLoadable: jest.fn(() => true) },
        { name: "valueRequired", value: ["r"], isLoadable: jest.fn(() => true) },
        { name: "visibleInStorefront", value: ["vi"], isLoadable: jest.fn(() => true) },
      ];

      // Act & Assert
      tokens.forEach(token => {
        const result = instance.filterByUrlToken(token as any);

        expect(result).toHaveLength(1);
      });
    });

    it("should handle mixed loadable and non-loadable tokens", () => {
      // Arrange
      const channels: any[] = [
        { label: "Channel 1", value: "ch1", slug: "channel-1" },
      ];
      const instance = new InitialAttributesStateResponse(channels);

      const loadableToken = {
        name: "channel",
        value: ["channel-1"],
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
      expect(loadableResult).toEqual(channels);
      expect(nonLoadableResult).toEqual(["raw-value"]);
    });
  });

  describe("edge cases", () => {
    it("should handle very large arrays", () => {
      // Arrange
      const channels: any[] = Array.from({ length: 100 }, (_, i) => ({
        label: `Channel ${i}`,
        value: `ch${i}`,
        slug: `channel-${i}`,
      }));
      const instance = new InitialAttributesStateResponse(channels);
      const mockToken = {
        name: "channel",
        value: ["channel-0", "channel-50", "channel-99"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toHaveLength(3);
      
      expect((result[0] as any).slug).toBe("channel-0");
      expect((result[1] as any).slug).toBe("channel-50");
      expect((result[2] as any).slug).toBe("channel-99");
    });

    it("should handle duplicate slugs in data", () => {
      // Arrange
      const channels: any[] = [
        { label: "Channel 1", value: "ch1", slug: "duplicate" },
        { label: "Channel 2", value: "ch2", slug: "duplicate" },
      ];
      const instance = new InitialAttributesStateResponse(channels);
      const mockToken = {
        name: "channel",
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
      const channels: any[] = [
        { label: "Channel 1", value: "ch1", slug: "channel-1" },
      ];
      const instance = new InitialAttributesStateResponse(channels);
      const mockToken = {
        name: "channel",
        value: ["channel-1", "channel-1", "channel-1"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([{ label: "Channel 1", value: "ch1", slug: "channel-1" }]);
    });

    it("should be case-sensitive when filtering", () => {
      // Arrange
      const channels: any[] = [
        { label: "Channel 1", value: "ch1", slug: "Channel-1" },
      ];
      const instance = new InitialAttributesStateResponse(channels);
      const mockToken = {
        name: "channel",
        value: ["channel-1"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([]);
    });

    it("should handle special characters in slugs", () => {
      // Arrange
      const channels: any[] = [
        { label: "Channel", value: "ch", slug: "channel-special_char.test" },
      ];
      const instance = new InitialAttributesStateResponse(channels);
      const mockToken = {
        name: "channel",
        value: ["channel-special_char.test"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual(channels);
    });
  });

  describe("interface compliance", () => {
    it("should implement InitialAttributesState interface", () => {
      // Arrange
      const instance = InitialAttributesStateResponse.empty();

      // Assert
      expect(instance).toHaveProperty("channels");
      expect(instance).toHaveProperty("attributeTypes");
      expect(instance).toHaveProperty("filterableInStorefront");
      expect(instance).toHaveProperty("isVariantOnly");
      expect(instance).toHaveProperty("valueRequired");
      expect(instance).toHaveProperty("visibleInStorefront");
    });

    it("should have all properties as arrays", () => {
      // Arrange
      const instance = InitialAttributesStateResponse.empty();

      // Assert
      expect(Array.isArray(instance.channels)).toBe(true);
      expect(Array.isArray(instance.attributeTypes)).toBe(true);
      expect(Array.isArray(instance.filterableInStorefront)).toBe(true);
      expect(Array.isArray(instance.isVariantOnly)).toBe(true);
      expect(Array.isArray(instance.valueRequired)).toBe(true);
      expect(Array.isArray(instance.visibleInStorefront)).toBe(true);
    });

    it("should allow assignment to InitialAttributesState type", () => {
      // Arrange
      const instance: InitialAttributesState = new InitialAttributesStateResponse();

      // Assert
      expect(instance.channels).toEqual([]);
      expect(instance.attributeTypes).toEqual([]);
    });
  });

  describe("real-world scenarios", () => {
    it("should handle product attribute filtering", () => {
      // Arrange
      const channels: any[] = [
        { label: "US Store", value: "us", slug: "us-store" },
        { label: "EU Store", value: "eu", slug: "eu-store" },
      ];
      const attributeTypes: any[] = [
        { label: "Text", value: "text", slug: "text" },
        { label: "Rich Text", value: "rich", slug: "rich-text" },
        { label: "Dropdown", value: "drop", slug: "dropdown" },
      ];
      const instance = new InitialAttributesStateResponse(channels, attributeTypes);

      const channelToken = {
        name: "channel",
        value: ["us-store"],
        isLoadable: jest.fn(() => true),
      } as any;
      const typeToken = {
        name: "attributeType",
        value: ["text", "dropdown"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const channelResult = instance.filterByUrlToken(channelToken);
      const typeResult = instance.filterByUrlToken(typeToken);

      // Assert
      expect(channelResult).toHaveLength(1);
      expect(typeResult).toHaveLength(2);
    });

    it("should handle storefront visibility filtering", () => {
      // Arrange
      const visibleInStorefront: any[] = [
        { label: "Visible", value: "yes", slug: "visible" },
        { label: "Hidden", value: "no", slug: "hidden" },
      ];
      const filterableInStorefront: any[] = [
        { label: "Filterable", value: "yes", slug: "filterable" },
        { label: "Not Filterable", value: "no", slug: "not-filterable" },
      ];
      const instance = new InitialAttributesStateResponse(
        [],
        [],
        filterableInStorefront,
        [],
        [],
        visibleInStorefront,
      );

      const visibleToken = {
        name: "visibleInStorefront",
        value: ["visible"],
        isLoadable: jest.fn(() => true),
      } as any;
      const filterableToken = {
        name: "filterableInStorefront",
        value: ["filterable"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const visibleResult = instance.filterByUrlToken(visibleToken);
      const filterableResult = instance.filterByUrlToken(filterableToken);

      // Assert
      expect(visibleResult).toHaveLength(1);
      expect(filterableResult).toHaveLength(1);
    });

    it("should handle variant-specific attribute filtering", () => {
      // Arrange
      const isVariantOnly: any[] = [
        { label: "Product Only", value: "no", slug: "product-only" },
        { label: "Variant Only", value: "yes", slug: "variant-only" },
      ];
      const valueRequired: any[] = [
        { label: "Required", value: "yes", slug: "required" },
        { label: "Optional", value: "no", slug: "optional" },
      ];
      const instance = new InitialAttributesStateResponse([], [], [], isVariantOnly, valueRequired);

      const variantToken = {
        name: "isVariantOnly",
        value: ["variant-only"],
        isLoadable: jest.fn(() => true),
      } as any;
      const requiredToken = {
        name: "valueRequired",
        value: ["required"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const variantResult = instance.filterByUrlToken(variantToken);
      const requiredResult = instance.filterByUrlToken(requiredToken);

      // Assert
      expect(variantResult).toEqual([{ label: "Variant Only", value: "yes", slug: "variant-only" }]);
      expect(requiredResult).toEqual([{ label: "Required", value: "yes", slug: "required" }]);
    });
  });
});