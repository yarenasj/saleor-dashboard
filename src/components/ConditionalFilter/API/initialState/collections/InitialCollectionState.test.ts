import {
  InitialCollectionState,
  InitialCollectionStateResponse,
} from "./InitialCollectionState";

// Mock UrlToken
jest.mock("@dashboard/components/ConditionalFilter/ValueProvider/UrlToken");

describe("InitialCollectionStateResponse", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("constructor", () => {
    it("should create instance with all empty arrays by default", () => {
      // Arrange & Act
      const instance = new InitialCollectionStateResponse();

      // Assert
      expect(instance.channel).toEqual([]);
      expect(instance.published).toEqual([]);
      expect(instance.metadata).toEqual([]);
    });

    it("should create instance with provided channel", () => {
      // Arrange
      const channel: any[] = [
        { label: "Channel 1", value: "ch1", slug: "channel-1" },
      ];

      // Act
      const instance = new InitialCollectionStateResponse(channel);

      // Assert
      expect(instance.channel).toEqual(channel);
      expect(instance.published).toEqual([]);
      expect(instance.metadata).toEqual([]);
    });

    it("should create instance with all parameters provided", () => {
      // Arrange
      const channel: any[] = [{ label: "Channel 1", value: "ch1", slug: "channel-1" }];
      const published: any[] = [{ label: "Published", value: "pub", slug: "published" }];
      const metadata: any[] = [{ label: "Meta", value: "meta", slug: "metadata-1" }];

      // Act
      const instance = new InitialCollectionStateResponse(channel, published, metadata);

      // Assert
      expect(instance.channel).toEqual(channel);
      expect(instance.published).toEqual(published);
      expect(instance.metadata).toEqual(metadata);
    });

    it("should create instance with partial parameters", () => {
      // Arrange
      const channel: any[] = [{ label: "Channel 1", value: "ch1", slug: "channel-1" }];
      const published: any[] = [{ label: "Published", value: "pub", slug: "published" }];

      // Act
      const instance = new InitialCollectionStateResponse(channel, published);

      // Assert
      expect(instance.channel).toEqual(channel);
      expect(instance.published).toEqual(published);
      expect(instance.metadata).toEqual([]);
    });
  });

  describe("empty static method", () => {
    it("should return instance with all empty arrays", () => {
      // Act
      const instance = InitialCollectionStateResponse.empty();

      // Assert
      expect(instance).toBeInstanceOf(InitialCollectionStateResponse);
      expect(instance.channel).toEqual([]);
      expect(instance.published).toEqual([]);
      expect(instance.metadata).toEqual([]);
    });

    it("should create new instance each time", () => {
      // Act
      const instance1 = InitialCollectionStateResponse.empty();
      const instance2 = InitialCollectionStateResponse.empty();

      // Assert
      expect(instance1).not.toBe(instance2);
      expect(instance1).toEqual(instance2);
    });
  });

  describe("filterByUrlToken", () => {
    describe("when token is not loadable", () => {
      it("should return token value as string array", () => {
        // Arrange
        const instance = InitialCollectionStateResponse.empty();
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
        const instance = InitialCollectionStateResponse.empty();
        const mockToken = {
          name: "published",
          value: "true",
          isLoadable: jest.fn(() => false),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual(["true"]);
      });

      it("should handle empty string value", () => {
        // Arrange
        const instance = InitialCollectionStateResponse.empty();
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

      it("should handle numeric value", () => {
        // Arrange
        const instance = InitialCollectionStateResponse.empty();
        const mockToken = {
          name: "metadata",
          value: "123",
          isLoadable: jest.fn(() => false),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual(["123"]);
      });
    });

    describe("when token is loadable - channel with array value", () => {
      it("should filter channels by slug with array value", () => {
        // Arrange
        const channel: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: "channel-2" },
          { label: "Channel 3", value: "ch3", slug: "channel-3" },
        ];
        const instance = new InitialCollectionStateResponse(channel);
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
        const channel: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
        ];
        const instance = new InitialCollectionStateResponse(channel);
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

      it("should handle empty array value", () => {
        // Arrange
        const channel: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
        ];
        const instance = new InitialCollectionStateResponse(channel);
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
    });

    describe("when token is loadable - channel with string value", () => {
      it("should filter channels by slug with string value", () => {
        // Arrange
        const channel: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: "channel-2" },
        ];
        const instance = new InitialCollectionStateResponse(channel);
        const mockToken = {
          name: "channel",
          value: "channel-1",
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Channel 1", value: "ch1", slug: "channel-1" }]);
      });

      it("should return empty array when string value does not match", () => {
        // Arrange
        const channel: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
        ];
        const instance = new InitialCollectionStateResponse(channel);
        const mockToken = {
          name: "channel",
          value: "non-existent",
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([]);
      });

      it("should handle empty string value in loadable token", () => {
        // Arrange
        const channel: any[] = [
          { label: "Channel 1", value: "ch1", slug: "" },
        ];
        const instance = new InitialCollectionStateResponse(channel);
        const mockToken = {
          name: "channel",
          value: "",
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Channel 1", value: "ch1", slug: "" }]);
      });
    });

    describe("when token is loadable - published", () => {
      it("should filter published by slug with array value", () => {
        // Arrange
        const published: any[] = [
          { label: "Published", value: "pub", slug: "published" },
          { label: "Hidden", value: "hid", slug: "hidden" },
        ];
        const instance = new InitialCollectionStateResponse([], published);
        const mockToken = {
          name: "published",
          value: ["published"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Published", value: "pub", slug: "published" }]);
      });

      it("should filter published by slug with string value", () => {
        // Arrange
        const published: any[] = [
          { label: "Published", value: "pub", slug: "published" },
          { label: "Hidden", value: "hid", slug: "hidden" },
        ];
        const instance = new InitialCollectionStateResponse([], published);
        const mockToken = {
          name: "published",
          value: "hidden",
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Hidden", value: "hid", slug: "hidden" }]);
      });
    });

    describe("when token is loadable - metadata", () => {
      it("should filter metadata by slug with array value", () => {
        // Arrange
        const metadata: any[] = [
          { label: "Meta 1", value: "m1", slug: "meta-1" },
          { label: "Meta 2", value: "m2", slug: "meta-2" },
          { label: "Meta 3", value: "m3", slug: "meta-3" },
        ];
        const instance = new InitialCollectionStateResponse([], [], metadata);
        const mockToken = {
          name: "metadata",
          value: ["meta-1", "meta-3"],
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([
          { label: "Meta 1", value: "m1", slug: "meta-1" },
          { label: "Meta 3", value: "m3", slug: "meta-3" },
        ]);
      });

      it("should filter metadata by slug with string value", () => {
        // Arrange
        const metadata: any[] = [
          { label: "Meta 1", value: "m1", slug: "meta-1" },
        ];
        const instance = new InitialCollectionStateResponse([], [], metadata);
        const mockToken = {
          name: "metadata",
          value: "meta-1",
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Meta 1", value: "m1", slug: "meta-1" }]);
      });
    });

    describe("when token name is unknown", () => {
      it("should return empty array for unknown token name", () => {
        // Arrange
        const instance = InitialCollectionStateResponse.empty();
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
        const instance = InitialCollectionStateResponse.empty();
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
      it("should filter multiple matching items with array value", () => {
        // Arrange
        const channel: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: "channel-2" },
          { label: "Channel 3", value: "ch3", slug: "channel-3" },
          { label: "Channel 4", value: "ch4", slug: "channel-4" },
        ];
        const instance = new InitialCollectionStateResponse(channel);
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

      it("should return single item with string value", () => {
        // Arrange
        const channel: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: "channel-2" },
        ];
        const instance = new InitialCollectionStateResponse(channel);
        const mockToken = {
          name: "channel",
          value: "channel-2",
          isLoadable: jest.fn(() => true),
        } as any;

        // Act
        const result = instance.filterByUrlToken(mockToken);

        // Assert
        expect(result).toEqual([{ label: "Channel 2", value: "ch2", slug: "channel-2" }]);
      });

      it("should handle items with null slug", () => {
        // Arrange
        const channel: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: null },
        ];
        const instance = new InitialCollectionStateResponse(channel);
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

      it("should handle items with undefined slug", () => {
        // Arrange
        const channel: any[] = [
          { label: "Channel 1", value: "ch1", slug: "channel-1" },
          { label: "Channel 2", value: "ch2", slug: undefined },
        ];
        const instance = new InitialCollectionStateResponse(channel);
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

      it("should handle empty slug strings", () => {
        // Arrange
        const channel: any[] = [
          { label: "Channel 1", value: "ch1", slug: "" },
          { label: "Channel 2", value: "ch2", slug: "channel-2" },
        ];
        const instance = new InitialCollectionStateResponse(channel);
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
      const channel: any[] = [{ label: "Ch", value: "ch", slug: "ch" }];
      const published: any[] = [{ label: "Pub", value: "p", slug: "p" }];
      const metadata: any[] = [{ label: "Meta", value: "m", slug: "m" }];

      const instance = new InitialCollectionStateResponse(channel, published, metadata);

      // Test through filterByUrlToken since getEntryByName is private
      const channelToken = {
        name: "channel",
        value: ["ch"],
        isLoadable: jest.fn(() => true),
      } as any;
      const publishedToken = {
        name: "published",
        value: ["p"],
        isLoadable: jest.fn(() => true),
      } as any;
      const metadataToken = {
        name: "metadata",
        value: ["m"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act & Assert
      expect(instance.filterByUrlToken(channelToken)).toEqual(channel);
      expect(instance.filterByUrlToken(publishedToken)).toEqual(published);
      expect(instance.filterByUrlToken(metadataToken)).toEqual(metadata);
    });

    it("should return empty array for unknown field name", () => {
      // Arrange
      const instance = InitialCollectionStateResponse.empty();
      const mockToken = {
        name: "unknown",
        value: ["value"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe("integration scenarios", () => {
    it("should handle complex filtering scenario", () => {
      // Arrange
      const channel: any[] = [
        { label: "Default", value: "def", slug: "default" },
        { label: "Mobile", value: "mob", slug: "mobile" },
        { label: "Web", value: "web", slug: "web" },
      ];
      const published: any[] = [
        { label: "Published", value: "pub", slug: "published" },
        { label: "Hidden", value: "hid", slug: "hidden" },
      ];
      const instance = new InitialCollectionStateResponse(channel, published);

      const channelToken = {
        name: "channel",
        value: ["default", "mobile"],
        isLoadable: jest.fn(() => true),
      } as any;
      const publishedToken = {
        name: "published",
        value: "published",
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const channelResult = instance.filterByUrlToken(channelToken);
      const publishedResult = instance.filterByUrlToken(publishedToken);

      // Assert
      expect(channelResult).toHaveLength(2);
      expect(publishedResult).toHaveLength(1);
    });

    it("should handle filtering all collection filter types", () => {
      // Arrange
      const instance = new InitialCollectionStateResponse(
        [{ label: "Channel", value: "ch", slug: "ch" }],
        [{ label: "Published", value: "p", slug: "p" }],
        [{ label: "Metadata", value: "m", slug: "m" }],
      );

      const tokens = [
        { name: "channel", value: ["ch"], isLoadable: jest.fn(() => true) },
        { name: "published", value: "p", isLoadable: jest.fn(() => true) },
        { name: "metadata", value: ["m"], isLoadable: jest.fn(() => true) },
      ];

      // Act & Assert
      tokens.forEach(token => {
        const result = instance.filterByUrlToken(token as any);

        expect(result).toHaveLength(1);
      });
    });

    it("should handle mixed loadable and non-loadable tokens", () => {
      // Arrange
      const channel: any[] = [
        { label: "Channel 1", value: "ch1", slug: "channel-1" },
      ];
      const instance = new InitialCollectionStateResponse(channel);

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
      expect(loadableResult).toEqual(channel);
      expect(nonLoadableResult).toEqual(["raw-value"]);
    });

    it("should handle multiple fields in single instance", () => {
      // Arrange
      const channel: any[] = [
        { label: "US", value: "us", slug: "us-channel" },
        { label: "EU", value: "eu", slug: "eu-channel" },
      ];
      const published: any[] = [
        { label: "Yes", value: "y", slug: "yes" },
        { label: "No", value: "n", slug: "no" },
      ];
      const metadata: any[] = [
        { label: "Featured", value: "feat", slug: "featured" },
      ];
      const instance = new InitialCollectionStateResponse(channel, published, metadata);

      const channelToken = {
        name: "channel",
        value: ["us-channel"],
        isLoadable: jest.fn(() => true),
      } as any;
      const publishedToken = {
        name: "published",
        value: "yes",
        isLoadable: jest.fn(() => true),
      } as any;
      const metadataToken = {
        name: "metadata",
        value: ["featured"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const channelResult = instance.filterByUrlToken(channelToken);
      const publishedResult = instance.filterByUrlToken(publishedToken);
      const metadataResult = instance.filterByUrlToken(metadataToken);

      // Assert
      expect(channelResult).toHaveLength(1);
      expect(publishedResult).toHaveLength(1);
      expect(metadataResult).toHaveLength(1);
    });
  });

  describe("edge cases", () => {
    it("should handle very large arrays", () => {
      // Arrange
      const channel: any[] = Array.from({ length: 100 }, (_, i) => ({
        label: `Channel ${i}`,
        value: `ch${i}`,
        slug: `channel-${i}`,
      }));
      const instance = new InitialCollectionStateResponse(channel);
      const mockToken = {
        name: "channel",
        value: ["channel-0", "channel-50", "channel-99"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken) as any[];

      // Assert
      expect(result).toHaveLength(3);
      expect(result[0].slug).toBe("channel-0");
      expect(result[1].slug).toBe("channel-50");
      expect(result[2].slug).toBe("channel-99");
    });

    it("should handle duplicate slugs in data", () => {
      // Arrange
      const channel: any[] = [
        { label: "Channel 1", value: "ch1", slug: "duplicate" },
        { label: "Channel 2", value: "ch2", slug: "duplicate" },
      ];
      const instance = new InitialCollectionStateResponse(channel);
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
      const channel: any[] = [
        { label: "Channel 1", value: "ch1", slug: "channel-1" },
      ];
      const instance = new InitialCollectionStateResponse(channel);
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
      const channel: any[] = [
        { label: "Channel 1", value: "ch1", slug: "Channel-1" },
      ];
      const instance = new InitialCollectionStateResponse(channel);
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
      const channel: any[] = [
        { label: "Channel", value: "ch", slug: "channel-special_char.test" },
      ];
      const instance = new InitialCollectionStateResponse(channel);
      const mockToken = {
        name: "channel",
        value: ["channel-special_char.test"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toEqual(channel);
    });

    it("should handle string value matching multiple items with same slug", () => {
      // Arrange
      const published: any[] = [
        { label: "Published 1", value: "p1", slug: "published" },
        { label: "Published 2", value: "p2", slug: "published" },
      ];
      const instance = new InitialCollectionStateResponse([], published);
      const mockToken = {
        name: "published",
        value: "published",
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(mockToken);

      // Assert
      expect(result).toHaveLength(2);
    });
  });

  describe("interface compliance", () => {
    it("should implement InitialCollectionState interface", () => {
      // Arrange
      const instance = InitialCollectionStateResponse.empty();

      // Assert
      expect(instance).toHaveProperty("channel");
      expect(instance).toHaveProperty("published");
      expect(instance).toHaveProperty("metadata");
    });

    it("should have all properties as arrays", () => {
      // Arrange
      const instance = InitialCollectionStateResponse.empty();

      // Assert
      expect(Array.isArray(instance.channel)).toBe(true);
      expect(Array.isArray(instance.published)).toBe(true);
      expect(Array.isArray(instance.metadata)).toBe(true);
    });

    it("should allow assignment to InitialCollectionState type", () => {
      // Arrange
      const instance: InitialCollectionState = new InitialCollectionStateResponse();

      // Assert
      expect(instance.channel).toEqual([]);
      expect(instance.published).toEqual([]);
      expect(instance.metadata).toEqual([]);
    });
  });

  describe("real-world scenarios", () => {
    it("should handle collection filtering by channel and published status", () => {
      // Arrange
      const channel: any[] = [
        { label: "US Store", value: "us", slug: "us-store" },
        { label: "EU Store", value: "eu", slug: "eu-store" },
      ];
      const published: any[] = [
        { label: "Published", value: "pub", slug: "published" },
        { label: "Unpublished", value: "unpub", slug: "unpublished" },
      ];
      const instance = new InitialCollectionStateResponse(channel, published);

      const channelToken = {
        name: "channel",
        value: ["us-store"],
        isLoadable: jest.fn(() => true),
      } as any;
      const publishedToken = {
        name: "published",
        value: "published",
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const channelResult = instance.filterByUrlToken(channelToken);
      const publishedResult = instance.filterByUrlToken(publishedToken);

      // Assert
      expect(channelResult).toHaveLength(1);
      expect(publishedResult).toHaveLength(1);
    });

    it("should handle collection metadata filtering", () => {
      // Arrange
      const metadata: any[] = [
        { label: "Featured", value: "feat", slug: "featured" },
        { label: "Sale", value: "sale", slug: "sale" },
        { label: "New", value: "new", slug: "new-collection" },
      ];
      const instance = new InitialCollectionStateResponse([], [], metadata);

      const metadataToken = {
        name: "metadata",
        value: ["featured", "new-collection"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(metadataToken);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "Featured", value: "feat", slug: "featured" },
        { label: "New", value: "new", slug: "new-collection" },
      ]);
    });

    it("should handle published status toggling", () => {
      // Arrange
      const published: any[] = [
        { label: "Published", value: "yes", slug: "published" },
        { label: "Draft", value: "no", slug: "draft" },
      ];
      const instance = new InitialCollectionStateResponse([], published);

      const publishedToken = {
        name: "published",
        value: "published",
        isLoadable: jest.fn(() => true),
      } as any;
      const draftToken = {
        name: "published",
        value: "draft",
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const publishedResult = instance.filterByUrlToken(publishedToken);
      const draftResult = instance.filterByUrlToken(draftToken);

      // Assert
      expect(publishedResult).toEqual([{ label: "Published", value: "yes", slug: "published" }]);
      expect(draftResult).toEqual([{ label: "Draft", value: "no", slug: "draft" }]);
    });

    it("should handle multi-channel collection filtering", () => {
      // Arrange
      const channel: any[] = [
        { label: "North America", value: "na", slug: "north-america" },
        { label: "Europe", value: "eu", slug: "europe" },
        { label: "Asia", value: "as", slug: "asia" },
        { label: "Latin America", value: "la", slug: "latin-america" },
      ];
      const instance = new InitialCollectionStateResponse(channel);

      const regionalToken = {
        name: "channel",
        value: ["europe", "asia"],
        isLoadable: jest.fn(() => true),
      } as any;

      // Act
      const result = instance.filterByUrlToken(regionalToken);

      // Assert
      expect(result).toHaveLength(2);
      expect(result).toEqual([
        { label: "Europe", value: "eu", slug: "europe" },
        { label: "Asia", value: "as", slug: "asia" },
      ]);
    });
  });
});