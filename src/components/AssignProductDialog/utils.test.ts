import { ProductChannels, SelectedChannel } from "./types";
import { isProductAvailableInVoucherChannels } from "./utils";

describe("isProductAvailableInVoucherChannels", () => {
  describe("when selectedChannels is undefined or null", () => {
    it("should return true when selectedChannels is undefined", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, undefined);

      // Assert
      expect(result).toBe(true);
    });

    it("should return true when selectedChannels is undefined and productChannels is undefined", () => {
      // Act
      const result = isProductAvailableInVoucherChannels(undefined, undefined);

      // Assert
      expect(result).toBe(true);
    });

    it("should return true when selectedChannels is undefined and productChannels is empty", () => {
      // Arrange
      const productChannels: ProductChannels = [];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, undefined);

      // Assert
      expect(result).toBe(true);
    });
  });

  describe("when productChannels is undefined or null", () => {
    it("should return false when productChannels is undefined", () => {
      // Arrange
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-1" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(undefined, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });

    it("should return false when productChannels is undefined and selectedChannels has items", () => {
      // Arrange
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-1" } as any,
        { id: "channel-2" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(undefined, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe("when both arrays are empty", () => {
    it("should return false when both arrays are empty", () => {
      // Arrange
      const productChannels: ProductChannels = [];
      const selectedChannels: SelectedChannel[] = [];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });

    it("should return false when productChannels is empty and selectedChannels has items", () => {
      // Arrange
      const productChannels: ProductChannels = [];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-1" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe("when channels match", () => {
    it("should return true when product has one matching channel", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-1" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should return true when product has multiple channels and one matches", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
        { channel: { id: "channel-2" } } as any,
        { channel: { id: "channel-3" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-2" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should return true when multiple channels match", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
        { channel: { id: "channel-2" } } as any,
        { channel: { id: "channel-3" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-1" } as any,
        { id: "channel-3" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should return true when all channels match", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
        { channel: { id: "channel-2" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-1" } as any,
        { id: "channel-2" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should return true when selected channels is a superset of product channels", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-1" } as any,
        { id: "channel-2" } as any,
        { id: "channel-3" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });
  });

  describe("when channels do not match", () => {
    it("should return false when no channels match", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-2" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });

    it("should return false when product has multiple channels but none match", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
        { channel: { id: "channel-2" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-3" } as any,
        { id: "channel-4" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });

    it("should return false when selected has multiple channels but none match", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-2" } as any,
        { id: "channel-3" } as any,
        { id: "channel-4" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe("with different channel ID formats", () => {
    it("should match channels with UUID format IDs", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "550e8400-e29b-41d4-a716-446655440000" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "550e8400-e29b-41d4-a716-446655440000" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should match channels with numeric string IDs", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "12345" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "12345" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should match channels with alphanumeric IDs", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "ch_abc123def456" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "ch_abc123def456" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should not match similar but different IDs", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-10" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });

    it("should be case-sensitive when comparing IDs", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "Channel-1" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-1" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe("with large datasets", () => {
    it("should handle many product channels efficiently", () => {
      // Arrange
      const productChannels: ProductChannels = Array.from({ length: 100 }, (_, i) => ({
        channel: { id: `channel-${i}` },
      } as any));
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-50" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should handle many selected channels efficiently", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-target" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = Array.from({ length: 100 }, (_, i) => ({
        id: `channel-${i}`,
      } as any));
      
      selectedChannels.push({ id: "channel-target" } as any);

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should return false quickly when no match in large dataset", () => {
      // Arrange
      const productChannels: ProductChannels = Array.from({ length: 50 }, (_, i) => ({
        channel: { id: `product-channel-${i}` },
      } as any));
      const selectedChannels: SelectedChannel[] = Array.from({ length: 50 }, (_, i) => ({
        id: `selected-channel-${i}`,
      } as any));

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe("edge cases", () => {
    it("should handle duplicate channel IDs in product channels", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
        { channel: { id: "channel-1" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-1" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should handle duplicate channel IDs in selected channels", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "channel-1" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-1" } as any,
        { id: "channel-1" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should handle empty string as channel ID", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should handle whitespace in channel IDs", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: " channel-1 " } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: " channel-1 " } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should not trim or normalize channel IDs", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: " channel-1" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "channel-1" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });
  });

  describe("real-world scenarios", () => {
    it("should handle voucher available in default channel only", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "default-channel" } } as any,
        { channel: { id: "mobile-channel" } } as any,
        { channel: { id: "web-channel" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "default-channel" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should handle product available in subset of voucher channels", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "us-channel" } } as any,
        { channel: { id: "uk-channel" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "us-channel" } as any,
        { id: "uk-channel" } as any,
        { id: "eu-channel" } as any,
        { id: "asia-channel" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should handle product not available in any voucher channel", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "wholesale-channel" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "retail-channel" } as any,
        { id: "online-channel" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(false);
    });

    it("should handle multi-region product with regional voucher", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "north-america" } } as any,
        { channel: { id: "south-america" } } as any,
        { channel: { id: "europe" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "europe" } as any,
        { id: "asia" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should handle seasonal product with year-round voucher channels", () => {
      // Arrange
      const productChannels: ProductChannels = [
        { channel: { id: "summer-collection" } } as any,
        { channel: { id: "general-store" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "general-store" } as any,
        { id: "loyalty-program" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });
  });

  describe("order of operations", () => {
    it("should check selectedChannels undefined first", () => {
      // Arrange
      const productChannels: ProductChannels = undefined as any;
      const selectedChannels: SelectedChannel[] = undefined as any;

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });

    it("should return early when match is found", () => {
      // Arrange - First product channel matches
      const productChannels: ProductChannels = [
        { channel: { id: "match" } } as any,
        { channel: { id: "channel-2" } } as any,
        { channel: { id: "channel-3" } } as any,
      ];
      const selectedChannels: SelectedChannel[] = [
        { id: "match" } as any,
        { id: "other" } as any,
      ];

      // Act
      const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

      // Assert
      expect(result).toBe(true);
    });
  });
});