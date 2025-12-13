import { act, renderHook } from "@testing-library/react-hooks";

import { useLastLoginMethod } from "./useLastLoginMethod";

// Mock dependencies
const mockSetLocalStorage = jest.fn();
const mockGetLocalStorage = jest.fn();

jest.mock("@dashboard/hooks/useLocalStorage", () => {
  return jest.fn((key: string, defaultValue: any) => {
    const value = mockGetLocalStorage(key, defaultValue);
    
    return [value, mockSetLocalStorage];
  });
});

describe("useLastLoginMethod", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetLocalStorage.mockReturnValue(null);
  });

  describe("Initial State", () => {
    it("should return null as initial lastLoginMethod", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue(null);

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.lastLoginMethod).toBeNull();
    });

    it("should return false for hasUserLoggedViaExternalMethod when lastLoginMethod is null", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue(null);

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.hasUserLoggedViaExternalMethod).toBe(false);
    });

    it("should use correct localStorage key", () => {
      // Arrange & Act
      renderHook(() => useLastLoginMethod());

      // Assert
      expect(mockGetLocalStorage).toHaveBeenCalledWith("lastLoginMethod", null);
    });
  });

  describe("Password Login", () => {
    it("should return password as lastLoginMethod", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("password");

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.lastLoginMethod).toBe("password");
    });

    it("should return false for hasUserLoggedViaExternalMethod when lastLoginMethod is password", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("password");

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.hasUserLoggedViaExternalMethod).toBe(false);
    });
  });

  describe("External Login Methods", () => {
    it("should return oidc as lastLoginMethod", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("oidc");

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.lastLoginMethod).toBe("oidc");
    });

    it("should return true for hasUserLoggedViaExternalMethod when lastLoginMethod is oidc", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("oidc");

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
    });

    it("should return true for hasUserLoggedViaExternalMethod when lastLoginMethod is oauth", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("oauth");

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
    });

    it("should return true for hasUserLoggedViaExternalMethod when lastLoginMethod is saml", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("saml");

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
    });

    it("should return true for hasUserLoggedViaExternalMethod with any non-password method", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("custom-sso-provider");

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
      expect(result.current.lastLoginMethod).toBe("custom-sso-provider");
    });
  });

  describe("setLastLoginMethod", () => {
    it("should call setLastLoginMethod with password", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue(null);

      const { result } = renderHook(() => useLastLoginMethod());

      // Act
      act(() => {
        result.current.setLastLoginMethod("password");
      });

      // Assert
      expect(mockSetLocalStorage).toHaveBeenCalledWith("password");
    });

    it("should call setLastLoginMethod with external method", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue(null);

      const { result } = renderHook(() => useLastLoginMethod());

      // Act
      act(() => {
        result.current.setLastLoginMethod("oidc");
      });

      // Assert
      expect(mockSetLocalStorage).toHaveBeenCalledWith("oidc");
    });

    it("should call setLastLoginMethod with null to clear", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("oidc");

      const { result } = renderHook(() => useLastLoginMethod());

      // Act
      act(() => {
        result.current.setLastLoginMethod(null);
      });

      // Assert
      expect(mockSetLocalStorage).toHaveBeenCalledWith(null);
    });
  });

  describe("State Updates", () => {
    it("should update lastLoginMethod when setLastLoginMethod is called", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue(null);

      const { result, rerender } = renderHook(() => useLastLoginMethod());

      expect(result.current.lastLoginMethod).toBeNull();

      // Act - Simulate localStorage update
      mockGetLocalStorage.mockReturnValue("oidc");
      
      act(() => {
        result.current.setLastLoginMethod("oidc");
      });

      rerender();

      // Assert
      expect(mockSetLocalStorage).toHaveBeenCalledWith("oidc");
    });

    it("should update hasUserLoggedViaExternalMethod after changing login method", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("password");

      const { result, rerender } = renderHook(() => useLastLoginMethod());

      expect(result.current.hasUserLoggedViaExternalMethod).toBe(false);

      // Act - Change to external method
      mockGetLocalStorage.mockReturnValue("oidc");
      
      act(() => {
        result.current.setLastLoginMethod("oidc");
      });

      rerender();

      // Assert
      expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
    });
  });

  describe("Edge Cases", () => {
    it("should handle empty string as external method", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("");

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.lastLoginMethod).toBe("");
      expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
    });

    it("should handle special characters in method name", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("custom-method-123");

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.lastLoginMethod).toBe("custom-method-123");
      expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
    });

    it("should be case-sensitive for password check", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue("Password");

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
      expect(result.current.lastLoginMethod).toBe("Password");
    });
  });

  describe("Return Value Structure", () => {
    it("should return an object with correct properties", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue(null);

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(result.current).toHaveProperty("lastLoginMethod");
      expect(result.current).toHaveProperty("setLastLoginMethod");
      expect(result.current).toHaveProperty("hasUserLoggedViaExternalMethod");
    });

    it("should return setLastLoginMethod as a function", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue(null);

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(typeof result.current.setLastLoginMethod).toBe("function");
    });

    it("should return hasUserLoggedViaExternalMethod as a boolean", () => {
      // Arrange
      mockGetLocalStorage.mockReturnValue(null);

      // Act
      const { result } = renderHook(() => useLastLoginMethod());

      // Assert
      expect(typeof result.current.hasUserLoggedViaExternalMethod).toBe("boolean");
    });
  });
});