import { renderHook, act } from "@testing-library/react-hooks";
import { useLastLoginMethod } from "@dashboard/auth/hooks/useLastLoginMethod";
import useLocalStorage from "@dashboard/hooks/useLocalStorage";

jest.mock("@dashboard/hooks/useLocalStorage");

const mockedUseLocalStorage = useLocalStorage as jest.MockedFunction<typeof useLocalStorage>;

describe("useLastLoginMethod", () => {
  it("exposes lastLoginMethod, setter and external method flag", () => {
    const setValue = jest.fn();
    mockedUseLocalStorage.mockReturnValue(["password", setValue] as any);

    const { result, rerender } = renderHook(() => useLastLoginMethod());

    expect(result.current.lastLoginMethod).toBe("password");
    expect(result.current.hasUserLoggedViaExternalMethod).toBe(false);

    act(() => {
      result.current.setLastLoginMethod("external-provider" as any);
    });

    expect(setValue).toHaveBeenCalledWith("external-provider");

    mockedUseLocalStorage.mockReturnValue(["external-provider", setValue] as any);
    rerender();

    expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
  });
});
