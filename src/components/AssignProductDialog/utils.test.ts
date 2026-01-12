import { isProductAvailableInVoucherChannels } from "./utils";

describe("isProductAvailableInVoucherChannels", () => {
  it("should return true when no selected channels provided", () => {
    const productChannels = [
      { channel: { id: "channel1", name: "Channel 1" } },
      { channel: { id: "channel2", name: "Channel 2" } },
    ] as any;

    const result = isProductAvailableInVoucherChannels(productChannels, undefined);

    expect(result).toBe(true);
  });

  it("should return false when no product channels provided", () => {
    const selectedChannels = [
      { id: "channel1", name: "Channel 1" },
      { id: "channel2", name: "Channel 2" },
    ];

    const result = isProductAvailableInVoucherChannels(undefined, selectedChannels);

    expect(result).toBe(false);
  });

  it("should return true when product is available in at least one selected channel", () => {
    const productChannels = [
      { channel: { id: "channel1", name: "Channel 1" } },
      { channel: { id: "channel2", name: "Channel 2" } },
    ] as any;
    const selectedChannels = [
      { id: "channel2", name: "Channel 2" },
      { id: "channel3", name: "Channel 3" },
    ];

    const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

    expect(result).toBe(true);
  });

  it("should return false when product is not available in any selected channel", () => {
    const productChannels = [
      { channel: { id: "channel1", name: "Channel 1" } },
      { channel: { id: "channel2", name: "Channel 2" } },
    ] as any;
    const selectedChannels = [
      { id: "channel3", name: "Channel 3" },
      { id: "channel4", name: "Channel 4" },
    ];

    const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

    expect(result).toBe(false);
  });

  it("should return true when product is available in all selected channels", () => {
    const productChannels = [
      { channel: { id: "channel1", name: "Channel 1" } },
      { channel: { id: "channel2", name: "Channel 2" } },
      { channel: { id: "channel3", name: "Channel 3" } },
    ] as any;
    const selectedChannels = [
      { id: "channel1", name: "Channel 1" },
      { id: "channel2", name: "Channel 2" },
    ];

    const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

    expect(result).toBe(true);
  });

  it("should handle empty product channels array", () => {
    const productChannels: any[] = [];
    const selectedChannels = [{ id: "channel1", name: "Channel 1" }];

    const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

    expect(result).toBe(false);
  });

  it("should handle empty selected channels array", () => {
    const productChannels = [{ channel: { id: "channel1", name: "Channel 1" } } as any];
    const selectedChannels: any[] = [];

    const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

    expect(result).toBe(false);
  });

  it("should handle single channel match", () => {
    const productChannels = [{ channel: { id: "channel1", name: "Channel 1" } }] as any;
    const selectedChannels = [{ id: "channel1", name: "Channel 1" }];

    const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

    expect(result).toBe(true);
  });

  it("should be case-sensitive for channel IDs", () => {
    const productChannels = [{ channel: { id: "Channel1", name: "Channel 1" } }] as any;
    const selectedChannels = [{ id: "channel1", name: "Channel 1" }];

    const result = isProductAvailableInVoucherChannels(productChannels, selectedChannels);

    expect(result).toBe(false);
  });

  it("should handle both undefined parameters", () => {
    const result = isProductAvailableInVoucherChannels(undefined, undefined);

    expect(result).toBe(true);
  });
});
