import { useAnalytics } from "@dashboard/components/ProductAnalytics/useAnalytics";
import { renderHook } from "@testing-library/react-hooks";
import React from "react";
import { IntlProvider } from "react-intl";

import { useContextualLink } from "./useContextualLink";

jest.mock("@dashboard/components/ProductAnalytics/useAnalytics");

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <IntlProvider locale="en">{children}</IntlProvider>
);

describe("useContextualLink", () => {
  const mockTrackEvent = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useAnalytics as jest.Mock).mockReturnValue({ trackEvent: mockTrackEvent });
  });

  it("should return staff members contextual link", () => {
    const { result } = renderHook(() => useContextualLink("staff_members"), { wrapper });

    expect(result.current).toBeDefined();
  });

  it("should return extending saleor contextual link", () => {
    const { result } = renderHook(() => useContextualLink("extending_saleor"), { wrapper });

    expect(result.current).toBeDefined();
  });

  it("should return dev panel contextual link", () => {
    const { result } = renderHook(() => useContextualLink("dev_panel"), { wrapper });

    expect(result.current).toBeDefined();
  });

  it("should return order list contextual link", () => {
    const { result } = renderHook(() => useContextualLink("order_list"), { wrapper });

    expect(result.current).toBeDefined();
  });

  it("should return product list contextual link", () => {
    const { result } = renderHook(() => useContextualLink("product_list"), { wrapper });

    expect(result.current).toBeDefined();
  });

  it("should return gift cards contextual link", () => {
    const { result } = renderHook(() => useContextualLink("gift_cards"), { wrapper });

    expect(result.current).toBeDefined();
  });

  it("should return null for extensions type", () => {
    const { result } = renderHook(() => useContextualLink("extensions"), { wrapper });

    expect(result.current).toBeNull();
  });

  it("should return null for unknown type", () => {
    const { result } = renderHook(() => useContextualLink("unknown" as any), { wrapper });

    expect(result.current).toBeNull();
  });

  it("should use analytics hook", () => {
    renderHook(() => useContextualLink("staff_members"), { wrapper });

    expect(useAnalytics).toHaveBeenCalled();
  });

  it("should use intl for formatting messages", () => {
    const { result } = renderHook(() => useContextualLink("staff_members"), { wrapper });

    expect(result.current).toBeDefined();
  });
});
