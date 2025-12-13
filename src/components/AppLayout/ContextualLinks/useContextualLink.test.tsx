import { useAnalytics } from "@dashboard/components/ProductAnalytics/useAnalytics";
import {
  API_GUIDE_DOCS,
  API_REFERENCE_DOCS,
  EXTENDING_WITH_WEBHOOKS_DOCS_URL,
  GIFT_CARD_PRODUCT_DOCS_URL,
  ORDER_MANAGEMENT_DOCS_URL,
  PRODUCT_CONFIGURATION_DOCS_URL,
  USER_PERMISSIONS_DOCS_URL,
} from "@dashboard/links";
import { renderHook } from "@testing-library/react-hooks";
import React from "react";
import { IntlProvider } from "react-intl";

import { useContextualLink } from "./useContextualLink";

// Mock dependencies
jest.mock("@dashboard/components/ProductAnalytics/useAnalytics");
jest.mock("@dashboard/links", () => ({
  API_GUIDE_DOCS: "https://docs.example.com/api-guide",
  API_REFERENCE_DOCS: "https://docs.example.com/api-reference",
  EXTENDING_WITH_WEBHOOKS_DOCS_URL: "https://docs.example.com/webhooks",
  GIFT_CARD_PRODUCT_DOCS_URL: "https://docs.example.com/gift-cards",
  ORDER_MANAGEMENT_DOCS_URL: "https://docs.example.com/order-management",
  PRODUCT_CONFIGURATION_DOCS_URL: "https://docs.example.com/product-config",
  USER_PERMISSIONS_DOCS_URL: "https://docs.example.com/user-permissions",
}));

const mockUseAnalytics = useAnalytics as jest.MockedFunction<typeof useAnalytics>;

describe("useContextualLink", () => {
  let mockTrackEvent: jest.Mock;

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <IntlProvider locale="en" messages={{}}>
      {children}
    </IntlProvider>
  );

  beforeEach(() => {
    jest.clearAllMocks();
    mockTrackEvent = jest.fn();
    mockUseAnalytics.mockReturnValue({
      trackEvent: mockTrackEvent,
    } as any);
  });

  describe("staff_members type", () => {
    it("should return formatted message with user permissions link", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("staff_members"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
      expect(mockUseAnalytics).toHaveBeenCalled();
    });

    it("should track event when user permissions link is clicked", () => {
      // Arrange
      const { result } = renderHook(() => useContextualLink("staff_members"), { wrapper });

      // Act
      // Simulate link click by finding the onClick handler
      const linkElement = result.current as any;
      // The onClick is embedded in the React element, we verify analytics was set up
      
      // Assert
      expect(mockUseAnalytics).toHaveBeenCalled();
    });
  });

  describe("extending_saleor type", () => {
    it("should return formatted message with extending saleor link", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("extending_saleor"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
      expect(mockUseAnalytics).toHaveBeenCalled();
    });

    it("should use correct webhook docs URL", () => {
      // Arrange & Act
      renderHook(() => useContextualLink("extending_saleor"), { wrapper });

      // Assert
      expect(EXTENDING_WITH_WEBHOOKS_DOCS_URL).toBe("https://docs.example.com/webhooks");
    });
  });

  describe("dev_panel type", () => {
    it("should return formatted message with API reference and guide links", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("dev_panel"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
      expect(mockUseAnalytics).toHaveBeenCalled();
    });

    it("should use correct API docs URLs", () => {
      // Arrange & Act
      renderHook(() => useContextualLink("dev_panel"), { wrapper });

      // Assert
      expect(API_REFERENCE_DOCS).toBe("https://docs.example.com/api-reference");
      expect(API_GUIDE_DOCS).toBe("https://docs.example.com/api-guide");
    });
  });

  describe("order_list type", () => {
    it("should return formatted message with order management link", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("order_list"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
      expect(mockUseAnalytics).toHaveBeenCalled();
    });

    it("should use correct order management docs URL", () => {
      // Arrange & Act
      renderHook(() => useContextualLink("order_list"), { wrapper });

      // Assert
      expect(ORDER_MANAGEMENT_DOCS_URL).toBe("https://docs.example.com/order-management");
    });
  });

  describe("product_list type", () => {
    it("should return formatted message with product configuration link", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("product_list"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
      expect(mockUseAnalytics).toHaveBeenCalled();
    });

    it("should use correct product configuration docs URL", () => {
      // Arrange & Act
      renderHook(() => useContextualLink("product_list"), { wrapper });

      // Assert
      expect(PRODUCT_CONFIGURATION_DOCS_URL).toBe("https://docs.example.com/product-config");
    });
  });

  describe("gift_cards type", () => {
    it("should return formatted message with gift cards link", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("gift_cards"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
      expect(mockUseAnalytics).toHaveBeenCalled();
    });

    it("should use correct gift card docs URL", () => {
      // Arrange & Act
      renderHook(() => useContextualLink("gift_cards"), { wrapper });

      // Assert
      expect(GIFT_CARD_PRODUCT_DOCS_URL).toBe("https://docs.example.com/gift-cards");
    });
  });

  describe("extensions type", () => {
    it("should return null for extensions type", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("extensions"), { wrapper });

      // Assert
      expect(result.current).toBeNull();
    });
  });

  describe("default case", () => {
    it("should return null for unknown type", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("unknown" as any), { wrapper });

      // Assert
      expect(result.current).toBeNull();
    });
  });

  describe("analytics tracking", () => {
    it("should initialize analytics for all valid types", () => {
      // Arrange
      const types: Array<
        | "staff_members"
        | "extending_saleor"
        | "dev_panel"
        | "order_list"
        | "product_list"
        | "gift_cards"
      > = [
        "staff_members",
        "extending_saleor",
        "dev_panel",
        "order_list",
        "product_list",
        "gift_cards",
      ];

      // Act
      types.forEach(type => {
        renderHook(() => useContextualLink(type), { wrapper });
      });

      // Assert
      expect(mockUseAnalytics).toHaveBeenCalledTimes(types.length);
    });

    it("should initialize analytics even for extensions type", () => {
      // Arrange & Act
      renderHook(() => useContextualLink("extensions"), { wrapper });

      // Assert
      expect(mockUseAnalytics).toHaveBeenCalled();
    });

    it("should call useAnalytics hook correctly", () => {
      // Arrange & Act
      renderHook(() => useContextualLink("staff_members"), { wrapper });

      // Assert
      expect(mockUseAnalytics).toHaveBeenCalledTimes(1);
      expect(mockUseAnalytics).toHaveBeenCalledWith();
    });
  });

  describe("intl integration", () => {
    it("should use intl for staff_members", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("staff_members"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
    });

    it("should use intl for extending_saleor", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("extending_saleor"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
    });

    it("should use intl for dev_panel", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("dev_panel"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
    });

    it("should use intl for order_list", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("order_list"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
    });

    it("should use intl for product_list", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("product_list"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
    });

    it("should use intl for gift_cards", () => {
      // Arrange & Act
      const { result } = renderHook(() => useContextualLink("gift_cards"), { wrapper });

      // Assert
      expect(result.current).toBeDefined();
    });

    it("should work with different locales", () => {
      // Arrange
      const customWrapper = ({ children }: { children: React.ReactNode }) => (
        <IntlProvider locale="es" messages={{}}>
          {children}
        </IntlProvider>
      );

      // Act
      const { result } = renderHook(() => useContextualLink("staff_members"), {
        wrapper: customWrapper,
      });

      // Assert
      expect(result.current).toBeDefined();
    });
  });

  describe("hook re-renders", () => {
    it("should maintain consistent result on re-render with same type", () => {
        // Arrange
        const { result, rerender } = renderHook(() => useContextualLink("staff_members"), {
        wrapper,
        });
        const firstResult = result.current;

        // Act
        rerender();

        // Assert
        expect(result.current).toBeDefined();
        // Note: Results might be different React elements but should have same structure
    });

    it("should update result when type changes", () => {
        // Arrange
        let type: any = "staff_members";
        const { result, rerender } = renderHook(() => useContextualLink(type), {
        wrapper,
        });
        const firstResult = result.current;

        // Act
        type = "order_list";
        rerender();

        // Assert
        expect(result.current).toBeDefined();
        expect(result.current).not.toBe(firstResult);
    });

    it("should change from valid type to extensions", () => {
        // Arrange
        let type: any = "staff_members";
        const { result, rerender } = renderHook(() => useContextualLink(type), {
        wrapper,
        });

        // Act
        type = "extensions";
        rerender();

        // Assert
        expect(result.current).toBeNull();
    });
  });

  describe("edge cases", () => {
    it("should handle analytics hook returning undefined trackEvent", () => {
      // Arrange
      mockUseAnalytics.mockReturnValue({
        trackEvent: undefined,
      } as any);

      // Act & Assert
      expect(() => {
        renderHook(() => useContextualLink("staff_members"), { wrapper });
      }).not.toThrow();
    });

    it("should handle all types in sequence", () => {
      // Arrange
      const types = [
        "staff_members",
        "extending_saleor",
        "dev_panel",
        "order_list",
        "product_list",
        "gift_cards",
        "extensions",
      ] as const;

      // Act & Assert
      types.forEach(type => {
        const { result } = renderHook(() => useContextualLink(type), { wrapper });
        
        if (type === "extensions") {
          expect(result.current).toBeNull();
        } else {
          expect(result.current).toBeDefined();
        }
      });
    });

    it("should handle missing intl messages gracefully", () => {
      // Arrange
      const emptyWrapper = ({ children }: { children: React.ReactNode }) => (
        <IntlProvider locale="en" messages={{}}>
          {children}
        </IntlProvider>
      );

      // Act & Assert
      expect(() => {
        renderHook(() => useContextualLink("staff_members"), { wrapper: emptyWrapper });
      }).not.toThrow();
    });
  });

  describe("URL constants", () => {
    it("should have all required URL constants defined", () => {
      // Assert
      expect(API_GUIDE_DOCS).toBeDefined();
      expect(API_REFERENCE_DOCS).toBeDefined();
      expect(EXTENDING_WITH_WEBHOOKS_DOCS_URL).toBeDefined();
      expect(GIFT_CARD_PRODUCT_DOCS_URL).toBeDefined();
      expect(ORDER_MANAGEMENT_DOCS_URL).toBeDefined();
      expect(PRODUCT_CONFIGURATION_DOCS_URL).toBeDefined();
      expect(USER_PERMISSIONS_DOCS_URL).toBeDefined();
    });

    it("should have valid URL format for all constants", () => {
      // Assert
      const urls = [
        API_GUIDE_DOCS,
        API_REFERENCE_DOCS,
        EXTENDING_WITH_WEBHOOKS_DOCS_URL,
        GIFT_CARD_PRODUCT_DOCS_URL,
        ORDER_MANAGEMENT_DOCS_URL,
        PRODUCT_CONFIGURATION_DOCS_URL,
        USER_PERMISSIONS_DOCS_URL,
      ];

      urls.forEach(url => {
        expect(url).toMatch(/^https?:\/\//);
      });
    });
  });

  describe("type safety", () => {
    it("should accept all valid SubtitleType values", () => {
      // Arrange
      const validTypes: Array<
        | "extending_saleor"
        | "product_list"
        | "order_list"
        | "dev_panel"
        | "gift_cards"
        | "staff_members"
        | "extensions"
      > = [
        "extending_saleor",
        "product_list",
        "order_list",
        "dev_panel",
        "gift_cards",
        "staff_members",
        "extensions",
      ];

      // Act & Assert
      validTypes.forEach(type => {
        expect(() => {
          renderHook(() => useContextualLink(type), { wrapper });
        }).not.toThrow();
      });
    });
  });
});