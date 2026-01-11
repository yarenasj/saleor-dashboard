import React from "react";
import { render } from "@testing-library/react";

import { useContextualLink } from "./useContextualLink";
import { useAnalytics } from "@dashboard/components/ProductAnalytics/useAnalytics";
import { useIntl } from "react-intl";
import {
  USER_PERMISSIONS_DOCS_URL,
  ORDER_MANAGEMENT_DOCS_URL,
  PRODUCT_CONFIGURATION_DOCS_URL,
  GIFT_CARD_PRODUCT_DOCS_URL,
  API_REFERENCE_DOCS,
  API_GUIDE_DOCS,
} from "@dashboard/links";

jest.mock("@dashboard/components/ProductAnalytics/useAnalytics", () => ({
  useAnalytics: jest.fn(),
}));

jest.mock("react-intl", () => ({
  __esModule: true,
  ...jest.requireActual("react-intl"),
  useIntl: jest.fn(),
}));

jest.mock("./ContextualLine", () => ({
  ContextualLine: {
    Link: ({ children, ...props }: any) => <a data-test="contextual-link" {...props}>{children}</a>,
  },
}));

const mockedUseAnalytics = useAnalytics as jest.MockedFunction<typeof useAnalytics>;
const mockedUseIntl = useIntl as jest.MockedFunction<typeof useIntl>;

describe("useContextualLink", () => {
  beforeEach(() => {
    jest.resetAllMocks();

    mockedUseIntl.mockReturnValue({
      formatMessage: jest.fn((msg: any, values?: any) => ({ msg, values })) as any,
    } as any);
  });

  it("returns null for unknown type", () => {
    const trackEvent = jest.fn();
    mockedUseAnalytics.mockReturnValue({ trackEvent } as any);

    const result = useContextualLink("extensions" as any);

    expect(result).toBeNull();
  });

  it("creates staff_members contextual link and tracks click", () => {
    const trackEvent = jest.fn();
    mockedUseAnalytics.mockReturnValue({ trackEvent } as any);

    const result: any = useContextualLink("staff_members");

    const linkElement: any = result.values.userPermissions;

    expect(linkElement.props.href).toBe(USER_PERMISSIONS_DOCS_URL);

    // Simulate click on the contextual link
    linkElement.props.onClick();

    expect(trackEvent).toHaveBeenCalledWith("contextual_link_clicked", {
      type: "user_permissions_docs",
    });
  });

  it("creates order_list contextual link and tracks click", () => {
    const trackEvent = jest.fn();
    mockedUseAnalytics.mockReturnValue({ trackEvent } as any);

    const result: any = useContextualLink("order_list");

    const linkElement: any = result.values.orderManagement;

    expect(linkElement.props.href).toBe(ORDER_MANAGEMENT_DOCS_URL);

    linkElement.props.onClick();

    expect(trackEvent).toHaveBeenCalledWith("contextual_link_clicked", {
      type: "order_management_docs",
    });
  });

  it("creates product_list contextual link and tracks click", () => {
    const trackEvent = jest.fn();
    mockedUseAnalytics.mockReturnValue({ trackEvent } as any);

    const result: any = useContextualLink("product_list");

    const linkElement: any = result.values.productConfigurations;

    expect(linkElement.props.href).toBe(PRODUCT_CONFIGURATION_DOCS_URL);

    linkElement.props.onClick();

    expect(trackEvent).toHaveBeenCalledWith("contextual_link_clicked", {
      type: "product_configuration_docs",
    });
  });

  it("creates gift_cards contextual link and tracks click", () => {
    const trackEvent = jest.fn();
    mockedUseAnalytics.mockReturnValue({ trackEvent } as any);

    const result: any = useContextualLink("gift_cards");

    const linkElement: any = result.values.giftCards;

    expect(linkElement.props.href).toBe(GIFT_CARD_PRODUCT_DOCS_URL);

    linkElement.props.onClick();

    expect(trackEvent).toHaveBeenCalledWith("contextual_link_clicked", {
      type: "gift_card_product_docs",
    });
  });

  it("creates dev_panel contextual link with two links and tracks clicks", () => {
    const trackEvent = jest.fn();
    mockedUseAnalytics.mockReturnValue({ trackEvent } as any);

    const result: any = useContextualLink("dev_panel");

    const apiReferenceLink: any = result.values.apiReference;
    const apiGuideLink: any = result.values.apiGuide;

    expect(apiReferenceLink.props.href).toBe(API_REFERENCE_DOCS);
    expect(apiGuideLink.props.href).toBe(API_GUIDE_DOCS);

    apiReferenceLink.props.onClick();
    apiGuideLink.props.onClick();

    expect(trackEvent).toHaveBeenCalledWith("contextual_link_clicked", {
      type: "api_reference_docs",
    });
    expect(trackEvent).toHaveBeenCalledWith("contextual_link_clicked", {
      type: "api_guide_docs",
    });
  });
});
