import { ApolloError } from "@apollo/client";
import { AccountErrorCode } from "@dashboard/graphql";
import { useAuth, useAuthState } from "@saleor/sdk";
import { act, renderHook } from "@testing-library/react-hooks";

import { useAuthProvider } from "./useAuthProvider";

// Mocks de hooks y utilidades externas
jest.mock("@saleor/sdk");
jest.mock("@dashboard/hooks/useNotifier", () => jest.fn(() => jest.fn()));
jest.mock("@dashboard/hooks/useLocalStorage", () => jest.fn(() => [null]));
jest.mock("@dashboard/hooks/useNavigator", () => jest.fn(() => jest.fn()));
jest.mock("@dashboard/utils/credentialsManagement", () => ({
  checkIfCredentialsExist: jest.fn(() => false),
  isSupported: true,
  login: jest.fn(),
  loginWithCredentialsManagementAPI: jest.fn(),
  saveCredentials: jest.fn(),
}));
jest.mock("@dashboard/utils/urls", () => ({
  getAppMountUriForRedirect: jest.fn(() => "/dashboard/"),
}));
jest.mock("lodash/isEmpty", () => jest.fn(val => !(val && val.length > 0)));
jest.mock("url-join", () => jest.fn((...parts) => parts.join("/")));
jest.mock("../errors", () => ({
  parseAuthError: jest.fn(() => []),
}));
jest.mock("../utils", () => ({
  displayDemoMessage: jest.fn(),
}));
jest.mock("@dashboard/graphql", () => {
  const actual = jest.requireActual("@dashboard/graphql");

  return {
    ...actual,
    useUserDetailsQuery: jest.fn(() => ({
      data: { me: { email: "mock@example.com", isStaff: true, userPermissions: ["MANAGE_ORDERS"] } },
      refetch: jest.fn(),
    })),
    AccountErrorCode: actual.AccountErrorCode,
  };
});
jest.mock("react-intl", () => ({
  useIntl: jest.fn(() => ({
    formatMessage: (msg: any) => msg.defaultMessage || msg.id,
  })),
  defineMessages: jest.fn(x => x),
}));

// Setup de datos base
const mockLogin = jest.fn();
const mockGetExternalAuthUrl = jest.fn();
const mockGetExternalAccessToken = jest.fn();
const mockLogout = jest.fn();
const defaultSdkAuth = {
  login: mockLogin,
  getExternalAuthUrl: mockGetExternalAuthUrl,
  getExternalAccessToken: mockGetExternalAccessToken,
  logout: mockLogout,
};
const defaultAuthState = {
  authenticated: true,
  authenticating: false,
  user: { email: "mock@example.com", isStaff: true, userPermissions: ["MANAGE_ORDERS"] },
};

(useAuthState as jest.Mock).mockReturnValue(defaultAuthState);
(useAuth as jest.Mock).mockReturnValue(defaultSdkAuth);

const mockNotify = jest.fn();
const mockIntl = {
  formatMessage: (msg: any) => msg.defaultMessage || msg.id,
};
const mockApolloClient = { clearStore: jest.fn() };

describe("useAuthProvider", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Default state para cambios en ramas
    (useAuthState as jest.Mock).mockReturnValue({ ...defaultAuthState });
    (useAuth as jest.Mock).mockReturnValue({ ...defaultSdkAuth });
  });

  it("returns base context values and user", () => {
    const { result } = renderHook(() =>
      useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
    );

    expect(result.current.user).toEqual({ email: "mock@example.com", isStaff: true, userPermissions: ["MANAGE_ORDERS"] });
    expect(typeof result.current.login).toBe("function");
    expect(result.current.authenticated).toBe(true);
    expect(result.current.errors).toEqual([]);
  });

  describe("login", () => {
    it("should login successfully (happy path), call SDK login, and save credentials", async () => {
      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [],
            user: { email: "staff@example.com", userPermissions: ["MANAGE_USERS"], isStaff: true },
          },
        },
      });

      const { result } = renderHook(() =>
        useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
      );

      await act(async () => {
        await result.current.login!("staff@example.com", "password123");
      });
      expect(mockLogin).toHaveBeenCalledWith({
        email: "staff@example.com",
        password: "password123",
        includeDetails: false,
      });
      // saveCredentials debe llamarse

      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { saveCredentials } = require("@dashboard/utils/credentialsManagement");

      expect(saveCredentials).toHaveBeenCalledWith(expect.objectContaining({ email: "staff@example.com" }), "password123");
    });

    it("should set errors when login has invalid credentials", async () => {
      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [{ code: AccountErrorCode.INVALID_CREDENTIALS }],
            user: null,
          },
        },
      });

      const { result } = renderHook(() =>
        useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
      );
      
      await act(async () => {
        await result.current.login!("foo@example.com", "wrongpass");
      });
      expect(result.current.errors).toContain("invalidCredentials");
    });

    it("sets 'noPermissionsError' and calls logout if user has no permissions", async () => {
      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [],
            user: { email: "bad@example.com", isStaff: true, userPermissions: [] },
          },
        },
      });

      const logoutMock = jest.fn();

      (useAuth as jest.Mock).mockReturnValue({ ...defaultSdkAuth, logout: logoutMock });

      const { result } = renderHook(() =>
        useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
      );

      await act(async () => {
        await result.current.login!("bad@example.com", "any");
      });
      expect(result.current.errors).toContain("noPermissionsError");
      expect(logoutMock).toHaveBeenCalled();
    });

    it("sets error list for login delays and unknown codes", async () => {
      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [
              { code: AccountErrorCode.LOGIN_ATTEMPT_DELAYED },
              { code: "XXX" },
            ],
            user: null,
          },
        },
      });

      const { result } = renderHook(() =>
        useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
      );

      await act(async () => {
        await result.current.login!("delay@example.com", "password");
      });
      expect(result.current.errors).toContain("loginAttemptDelay");
      expect(result.current.errors).toContain("loginError");
    });

    it("handles ApolloError in login", async () => {
      mockLogin.mockRejectedValueOnce(new ApolloError({ networkError: new Error("fail") }));

      const { result } = renderHook(() =>
        useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
      );

      await act(async () => {
        await result.current.login!("err@example.com", "err");
      });
      expect(result.current.errors).toContain("unknownLoginError");
    });

    it("handles other login errors (non-Apollo)", async () => {
      mockLogin.mockRejectedValueOnce(new Error("random error"));

      const { result } = renderHook(() =>
        useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
      );

      await act(async () => {
        await result.current.login!("other@example.com", "x");
      });
      expect(result.current.errors).toContain("unknownLoginError");
    });
  });

  describe("logout", () => {
    it("calls apolloClient.clearStore and navigates to / if no errors/no externalLogoutUrl", async () => {
      const myLogout = jest.fn().mockResolvedValue({
        errors: [],
        data: { externalLogout: { logoutData: "" } },
      });
      

      (useAuth as jest.Mock).mockReturnValue({ ...defaultSdkAuth, logout: myLogout });

      const navigate = jest.fn();

      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const useNavigator = require("@dashboard/hooks/useNavigator");

      (useNavigator as jest.Mock).mockReturnValue(navigate);

      const { result } = renderHook(() =>
        useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
      );
      
      await act(async () => {
        await result.current.logout!();
      });
      expect(mockApolloClient.clearStore).toHaveBeenCalled();
      expect(navigate).toHaveBeenCalledWith("/");
    });

    it("navigates to externalLogoutUrl if returned", async () => {
      const myLogout = jest.fn().mockResolvedValue({
        errors: [],
        data: { externalLogout: { logoutData: JSON.stringify({ logoutUrl: "http://external-logout" }) } },
      });

      (useAuth as jest.Mock).mockReturnValue({ ...defaultSdkAuth, logout: myLogout });

      Object.defineProperty(window, "location", {
        value: { href: "" },
        writable: true,
      });

      const { result } = renderHook(() =>
        useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
      );
      
      await act(async () => {
        await result.current.logout!();
      });
      expect(window.location.href).toBe("http://external-logout");
    });
  });

  describe("external login", () => {
    it("requestLoginByExternalPlugin serializes input, calls getExternalAuthUrl, returns url", async () => {
      mockGetExternalAuthUrl.mockResolvedValueOnce({
        data: { externalAuthenticationUrl: "http://test-external-url" },
      });

      const { result } = renderHook(() =>
        useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
      );
      const url = await act(async () =>
        result.current.requestLoginByExternalPlugin!("plug1", { foo: "bar" } as any),
      );

      expect(url).toEqual("http://test-external-url");
      expect(mockGetExternalAuthUrl).toHaveBeenCalled();
    });

    it("requestLoginByExternalPlugin handles JSON error", async () => {
      const { result } = renderHook(() =>
        useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
      );
      const circularRef: any = {};

      circularRef.me = circularRef; // Para forzar JSON.stringify error
      await act(async () =>
        result.current.requestLoginByExternalPlugin!("plugerr", circularRef),
      );
      expect(result.current.errors).toContain("externalLoginError");
    });

    it("loginByExternalPlugin returns early if no pluginId", async () => {
      const { result } = renderHook(() =>
        useAuthProvider({ intl: mockIntl as any, notify: mockNotify, apolloClient: mockApolloClient as any }),
      );
      
      await act(async () =>
        result.current.loginByExternalPlugin!(null, { inputVal: 1 } as any),
      );
      // Test: simplemente no debe lanzar ni cambiar estado
      expect(result.current.errors).toEqual([]);
    });
  });

  describe("side effects and flags", () => {
    it("sets errors to [] when authenticating changes and errors present", () => {
      // Tests el useEffect de [authenticating]
      const { result, rerender } = renderHook(
        (_) =>
          useAuthProvider({
            intl: mockIntl as any,
            notify: mockNotify,
            apolloClient: mockApolloClient as any,
          }),
        {
          initialProps: { authenticating: false, errors: ["unknownLoginError"] },
        },
      );

      // Force branch activating: cambia authenticating true y errors ya llenos
      // Debe setear a []
      act(() => {
        (useAuthState as jest.Mock).mockReturnValue({ ...defaultAuthState, authenticating: true });
        rerender({ authenticating: true, errors: ["unknownLoginError"] });
      });
      expect(result.current.errors).toEqual([]);
    });
  });
});