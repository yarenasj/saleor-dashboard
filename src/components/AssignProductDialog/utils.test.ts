import { isProductAvailableInVoucherChannels } from "@dashboard/components/AssignProductDialog/utils";

describe("isProductAvailableInVoucherChannels", () => {
  it("returns true when selected channels are not provided", () => {
    expect(isProductAvailableInVoucherChannels(undefined, undefined)).toBe(true);
    expect(isProductAvailableInVoucherChannels([], undefined)).toBe(true);
  });

  it("returns false when product has no channels but selected channels exist", () => {
    const selectedChannels = [{ id: "channel-1" }] as any;

    expect(isProductAvailableInVoucherChannels(undefined, selectedChannels)).toBe(false);
  });

  it("returns true when at least one selected channel matches a product channel", () => {
    const productChannels = [{ channel: { id: "channel-1" } }] as any;
    const selectedChannels = [{ id: "channel-1" }, { id: "channel-2" }] as any;

    expect(isProductAvailableInVoucherChannels(productChannels, selectedChannels)).toBe(true);
  });

  it("returns false when no selected channels match product channels", () => {
    const productChannels = [{ channel: { id: "channel-1" } }] as any;
    const selectedChannels = [{ id: "channel-2" }] as any;

    expect(isProductAvailableInVoucherChannels(productChannels, selectedChannels)).toBe(false);
  });
});
