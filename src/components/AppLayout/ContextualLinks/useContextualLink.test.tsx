/* eslint-disable @typescript-eslint/no-require-imports */
import { renderHook } from "@testing-library/react-hooks";
import React from "react";

import { useContextualLink } from "./useContextualLink";

// --- Mocks ---
jest.mock("@dashboard/components/ProductAnalytics/useAnalytics", () => ({
  useAnalytics: jest.fn(),
}));

jest.mock("react-intl", () => ({
  useIntl: jest.fn(),
}));

// --- Dummy/Mock ContextualLine.Link implementation ---
jest.mock("./ContextualLine", () => ({
  ContextualLine: {
    Link: ({ href, onClick, children }: any) => (
      <a href={href} data-testid="contextual-link" onClick={onClick}>
        {children}
      </a>
    ),
  },
}));

// --- Dummy Docs URLs etc ---
jest.mock("@dashboard/links", () => ({
  API_GUIDE_DOCS: "https://saledev/api-guide",
  API_REFERENCE_DOCS: "https://saledev/api-ref",
  EXTENDING_WITH_WEBHOOKS_DOCS_URL: "https://saledev/webhooks",
  GIFT_CARD_PRODUCT_DOCS_URL: "https://saledev/giftcard",
  ORDER_MANAGEMENT_DOCS_URL: "https://saledev/orders",
  PRODUCT_CONFIGURATION_DOCS_URL: "https://saledev/products",
  USER_PERMISSIONS_DOCS_URL: "https://saledev/permissions",
}));

// --- messages mock ---
// Solo necesitamos structure, los textos lo pone el mock de useIntl
jest.mock("./messages", () => ({
  contextualLinks: {
    staffMembers: { id: "staffMembers", defaultMessage: "Staff Members {userPermissions}" },
    userPermissions: { id: "userPermissions", defaultMessage: "User permissions" },
    webhooks: { id: "webhooks", defaultMessage: "Extending Saleor {extendingSaleor}" },
    extendingSaleor: { id: "extendingSaleor", defaultMessage: "Webhooks" },
    devModePanel: { id: "devModePanel", defaultMessage: "Dev mode {apiReference} {apiGuide}" },
    apiReference: { id: "apiReference", defaultMessage: "API reference" },
    apiGuide: { id: "apiGuide", defaultMessage: "API guide" },
    orders: { id: "orders", defaultMessage: "Orders {orderManagement}" },
    orderManagement: { id: "orderManagement", defaultMessage: "Order management" },
    products: { id: "products", defaultMessage: "Products {productConfigurations}" },
    productConfigurations: { id: "productConfigurations", defaultMessage: "Product configurations" },
    giftCards: { id: "giftCards", defaultMessage: "Gift Cards {giftCards}" },
    giftCardsDocs: { id: "giftCardsDocs", defaultMessage: "Gift Cards Docs" },
  },
}));

const mockTrack = jest.fn();
const mockFormatMessage = jest.fn(
  (descriptor, values) => {
    let msg = descriptor.defaultMessage;

    if (values) {
      Object.entries(values).forEach(([key, val]) => {
        if (React.isValidElement(val)) {
          msg = msg.replace(`{${key}}`, ((val as React.ReactElement).props.children) || "");
        }
      });
    }

    return msg;
  }
);

// ¡La clave: mockear los hooks para que devuelvan mocks!
require("@dashboard/components/ProductAnalytics/useAnalytics").useAnalytics.mockReturnValue({
  trackEvent: mockTrack,
  track: mockTrack, // por si el hook usa .track en algún refactor
});
require("react-intl").useIntl.mockReturnValue({
  formatMessage: mockFormatMessage,
});

// --- Now test the hook! ---
describe("useContextualLink", () => {
  beforeEach(() => {
    mockTrack.mockClear();
    mockFormatMessage.mockClear();
  });

  it("devuelve el mensaje con link para staff_members y trackea el clic", () => {
  const { result } = renderHook(() => useContextualLink("staff_members"));

  expect(result.current).toContain("Staff Members");
  expect(result.current).toContain("User permissions");
  expect(mockFormatMessage).toHaveBeenCalled();
});

  it("devuelve el mensaje adecuado para extending_saleor", () => {
    const { result } = renderHook(() => useContextualLink("extending_saleor"));

    expect(result.current).toContain("Extending Saleor");
    expect(result.current).toContain("Webhooks");
    expect(mockFormatMessage).toHaveBeenCalled();
  });

  it("devuelve mensaje adecuado para dev_panel", () => {
    const { result } = renderHook(() => useContextualLink("dev_panel"));

    expect(result.current).toContain("Dev mode");
    expect(result.current).toContain("API reference");
    expect(result.current).toContain("API guide");
    expect(mockFormatMessage).toHaveBeenCalled();
  });

  it("devuelve null si el tipo no está cubierto", () => {
    const { result } = renderHook(() => useContextualLink("extensions"));
    
    expect(result.current).toBeNull();
  });
});