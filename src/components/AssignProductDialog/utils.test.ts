import { isProductAvailableInVoucherChannels } from "./utils";

const fullChannel = (id: string) => ({
  __typename: "Channel" as const,
  id,
  name: `Channel ${id}`,
  currencyCode: "USD",
});

const productChannelListing = (id: string) => ({
  __typename: "ProductChannelListing" as const,
  id: `prod-channel-${id}`,
  isPublished: true,
  publishedAt: "2024-01-01T00:00:00Z",
  isAvailableForPurchase: true,
  availableForPurchaseAt: "2024-01-02T00:00:00Z",
  visibleInListings: true,
  channel: fullChannel(id),
});

describe("isProductAvailableInVoucherChannels", () => {
  it("retorna true si no hay selectedChannels", () => {
    expect(
      isProductAvailableInVoucherChannels(
        [productChannelListing("1")], undefined)
    ).toBe(true);
    expect(isProductAvailableInVoucherChannels(undefined, undefined)).toBe(true);
  });

  it("retorna false si hay selectedChannels pero no productChannels", () => {
    expect(
      isProductAvailableInVoucherChannels(
        undefined, [fullChannel("1")]
      )
    ).toBe(false);
  });

  it("retorna true si hay IDs en común", () => {
    const productChannels = [
      productChannelListing("1"),
      productChannelListing("2"),
    ];
    const selectedChannels = [
      fullChannel("2"),
      fullChannel("3"),
    ];

    expect(isProductAvailableInVoucherChannels(productChannels, selectedChannels)).toBe(true);
  });

  it("retorna false si no hay IDs en común", () => {
    const productChannels = [
      productChannelListing("1"),
      productChannelListing("2"),
    ];
    const selectedChannels = [
      fullChannel("3"),
      fullChannel("4"),
    ];
    
    expect(isProductAvailableInVoucherChannels(productChannels, selectedChannels)).toBe(false);
  });

  it("retorna false si ambos arrays están vacíos", () => {
    expect(isProductAvailableInVoucherChannels([], [])).toBe(false);
  });

  it("retorna true si hay al menos un canal en común (caso mínimo)", () => {
    expect(
      isProductAvailableInVoucherChannels(
        [productChannelListing("a")],
        [fullChannel("a")]
      )
    ).toBe(true);
  });
});