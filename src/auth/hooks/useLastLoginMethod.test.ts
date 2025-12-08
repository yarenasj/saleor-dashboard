import useLocalStorage from "@dashboard/hooks/useLocalStorage";
import { act,renderHook } from "@testing-library/react-hooks";

import { useLastLoginMethod } from "./useLastLoginMethod";

// Mock del hook de localStorage
jest.mock("@dashboard/hooks/useLocalStorage");

describe("useLastLoginMethod", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("devuelve el valor correcto cuando el método es null (no ha iniciado sesión)", () => {
    // Simula valor localStorage null
    (useLocalStorage as jest.Mock).mockReturnValue([null, jest.fn()]);

    const { result } = renderHook(() => useLastLoginMethod());

    expect(result.current.lastLoginMethod).toBeNull();
    expect(result.current.hasUserLoggedViaExternalMethod).toBe(false);
  });

  it("devuelve false si el método es 'password'", () => {
    (useLocalStorage as jest.Mock).mockReturnValue(["password", jest.fn()]);

    const { result } = renderHook(() => useLastLoginMethod());

    expect(result.current.lastLoginMethod).toBe("password");
    expect(result.current.hasUserLoggedViaExternalMethod).toBe(false);
  });

  it("devuelve true si el método es uno externo (por ejemplo 'cloud')", () => {
    (useLocalStorage as jest.Mock).mockReturnValue(["cloud", jest.fn()]);

    const { result } = renderHook(() => useLastLoginMethod());

    expect(result.current.lastLoginMethod).toBe("cloud");
    expect(result.current.hasUserLoggedViaExternalMethod).toBe(true);
  });

  it("permite setear un nuevo método de login", () => {
    const setter = jest.fn();
    
    (useLocalStorage as jest.Mock).mockReturnValue(["oidc", setter]);

    const { result } = renderHook(() => useLastLoginMethod());

    act(() => {
      result.current.setLastLoginMethod("cloud");
    });

    expect(setter).toHaveBeenCalledWith("cloud");
  });
});