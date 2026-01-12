import useLocalStorage from "@dashboard/hooks/useLocalStorage";
import { renderHook } from "@testing-library/react-hooks";

import { useLastLoginMethod } from "./useLastLoginMethod";

jest.mock("@dashboard/hooks/useLocalStorage");

describe("useLastLoginMethod", () => {
  const mockSetLastLoginMethod = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return null as default lastLoginMethod", () => {
    (useLocalStorage as jest.Mock).mockReturnValue([null, mockSetLastLoginMethod]);

    const { result } = renderHook(() => useLastLoginMethod());

    expect(result.current.lastLoginMethod).toBeNull();
    expect(result.current.hasUserLoggedViaExternalMethod).toBe(false);
  });

  it("should return password as lastLoginMethod", () => {
    (useLocalStorage as jest.Mock).mockReturnValue(["password", mockSetLastLoginMethod]);

    const { result } = renderHook(() => useLastLoginMethod());

    expect(result.current.lastLoginMethod).toBe("password");
    expect(result.current.hasUserLoggedViaExternalMethod).toBe(false);
  });

  it("should return external method as lastLoginMethod", () => {
    (useLocalStorage as jest.Mock).mockReturnValue(["oauth", mockSetLastLoginMethod]);

    const { result } = renderHook(() => useLastLoginMethod());

    expect(result.current.lastLoginMethod).toBe("oauth");
    expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
  });

  it("should return setLastLoginMethod function", () => {
    (useLocalStorage as jest.Mock).mockReturnValue(["password", mockSetLastLoginMethod]);

    const { result } = renderHook(() => useLastLoginMethod());

    expect(result.current.setLastLoginMethod).toBe(mockSetLastLoginMethod);
  });

  it("should identify external login methods correctly", () => {
    const externalMethods = ["google", "facebook", "github", "saml"];

    externalMethods.forEach(method => {
      (useLocalStorage as jest.Mock).mockReturnValue([method, mockSetLastLoginMethod]);

      const { result } = renderHook(() => useLastLoginMethod());

      expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
    });
  });

  it("should use correct localStorage key", () => {
    (useLocalStorage as jest.Mock).mockReturnValue([null, mockSetLastLoginMethod]);

    renderHook(() => useLastLoginMethod());

    expect(useLocalStorage).toHaveBeenCalledWith("lastLoginMethod", null);
  });
});
