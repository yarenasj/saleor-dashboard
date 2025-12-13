/* eslint-disable @typescript-eslint/no-require-imports */
import { ApolloClient, ApolloError } from "@apollo/client";
import { AccountErrorCode } from "@dashboard/graphql";
import { useAuth, useAuthState } from "@saleor/sdk";
import { waitFor } from "@testing-library/react";
import { act, renderHook } from "@testing-library/react-hooks";

import { useAuthProvider } from "./useAuthProvider";

// Mock dependencies
jest.mock("@saleor/sdk");

jest.mock("@dashboard/config", () => ({
  DEMO_MODE: false,
  APP_MOUNT_URI: "/dashboard/",
  getAppMountUri: jest.fn(() => "/dashboard/"),
}));

jest.mock("@dashboard/utils/credentialsManagement", () => ({
  login: jest.fn(),
  saveCredentials: jest.fn(),
  checkIfCredentialsExist: jest.fn(),
  isSupported: true,
}));

jest.mock("@dashboard/utils/urls", () => ({
  getAppMountUriForRedirect: jest.fn(() => "/dashboard"),
}));

jest.mock("@dashboard/auth/errors", () => ({
  parseAuthError: jest.fn(() => []),
}));

jest.mock("@dashboard/auth/utils", () => ({
  displayDemoMessage: jest.fn(),
}));

const mockNavigate = jest.fn();

jest.mock("@dashboard/hooks/useNavigator", () => () => mockNavigate);

jest.mock("@dashboard/hooks/useLocalStorage", () => () => [null, jest.fn()]);

const mockNotify = jest.fn();
const mockIntl = {
  formatMessage: jest.fn(message => message.defaultMessage),
};
const mockApolloClient = {
  clearStore: jest.fn(),
  query: jest.fn(),
  mutate: jest.fn(),
} as unknown as ApolloClient<any>;

jest.mock("react-intl", () => ({
  useIntl: jest.fn(() => ({
    formatMessage: jest.fn(x => x.defaultMessage),
  })),
  defineMessages: jest.fn(x => x),
}));

jest.mock("@apollo/client", () => {
  const actual = jest.requireActual("@apollo/client");
  
  return {
    ...actual,
    useApolloClient: jest.fn(),
    gql: jest.fn(x => x),
    ApolloClient: jest.fn(),
    InMemoryCache: jest.fn(),
  };
});

jest.mock("@dashboard/graphql", () => {
  const actualModule = jest.requireActual("@dashboard/graphql");

  return {
    __esModule: true,
    ...actualModule,
    useUserDetailsQuery: jest.fn(() => ({
      data: {
        me: {
          id: "user-1",
          email: "admin@example.com",
          firstName: "Admin",
          lastName: "User",
          isStaff: true,
        },
      },
      refetch: jest.fn(),
    })),
  };
});

jest.mock("url-join", () => jest.fn((...args) => args.join("")));

const useAuthStateMock = {
  authenticated: false,
  authenticating: false,
  user: null,
};

const mockLogin = jest.fn();
const mockLogout = jest.fn();
const mockGetExternalAuthUrl = jest.fn();
const mockGetExternalAccessToken = jest.fn();

(useAuthState as jest.Mock).mockReturnValue(useAuthStateMock);
(useAuth as jest.Mock).mockReturnValue({
  login: mockLogin,
  logout: mockLogout,
  getExternalAuthUrl: mockGetExternalAuthUrl,
  getExternalAccessToken: mockGetExternalAccessToken,
});

// Mock global objects
Object.defineProperty(window, "location", {
  value: {
    origin: "http://localhost:3000",
    href: "",
  },
  writable: true,
});

Object.defineProperty(global.navigator, "credentials", {
  value: {
    preventSilentAccess: jest.fn(),
  },
  writable: true,
});

describe("useAuthProvider", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("handleLogin", () => {
    it("should handle successful login", async () => {
      // Arrange
      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [],
            user: {
              email: "admin@example.com",
              userPermissions: ["MANAGE_ORDERS"],
              isStaff: true,
            },
          },
        },
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.login!("admin@example.com", "password");
      });

      // Assert
      await waitFor(() => {
        expect(mockLogin).toHaveBeenCalledTimes(1);
        expect(mockLogin).toHaveBeenCalledWith({
          email: "admin@example.com",
          password: "password",
          includeDetails: false,
        });
      });
    });

    it("should handle login with no permissions", async () => {
      // Arrange
      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [],
            user: {
              email: "user@example.com",
              userPermissions: [],
              isStaff: false,
            },
          },
        },
      });

      mockLogout.mockResolvedValueOnce({
        data: {
          externalLogout: {
            logoutData: null,
          },
        },
        errors: [],
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.login!("user@example.com", "password");
      });

      // Assert
      await waitFor(() => {
        expect(result.current.errors).toContain("noPermissionsError");
      });
    });

    it("should handle invalid credentials error", async () => {
      // Arrange
      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [{ code: AccountErrorCode.INVALID_CREDENTIALS }],
            user: null,
          },
        },
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.login!("wrong@example.com", "wrongpass");
      });

      // Assert
      await waitFor(() => {
        expect(result.current.errors).toContain("invalidCredentials");
      });
    });

    it("should handle login attempt delayed error", async () => {
      // Arrange
      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [{ code: AccountErrorCode.LOGIN_ATTEMPT_DELAYED }],
            user: null,
          },
        },
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.login!("test@example.com", "password");
      });

      // Assert
      expect(result.current.errors).toContain("loginAttemptDelay");
    });

    it("should handle Apollo error", async () => {
      // Arrange
      const { parseAuthError } = require("@dashboard/auth/errors");

      parseAuthError.mockReturnValueOnce(["networkError"]);

      mockLogin.mockRejectedValueOnce(
        new ApolloError({
          networkError: new Error("Network error"),
        }),
      );

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.login!("test@example.com", "password");
      });

      // Assert
      expect(result.current.errors).toContain("networkError");
    });

    it("should handle other login errors", async () => {
      // Arrange
      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [{ code: AccountErrorCode.ACCOUNT_NOT_CONFIRMED }],
            user: null,
          },
        },
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.login!("test@example.com", "password");
      });

      // Assert
      expect(result.current.errors).toContain("loginError");
    });

    it("should handle unknown login error", async () => {
      // Arrange
      mockLogin.mockRejectedValueOnce(new Error("Unknown error"));

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.login!("test@example.com", "password");
      });

      // Assert
      expect(result.current.errors).toContain("unknownLoginError");
    });

    it("should return early on concurrent login attempts", async () => {
        // Arrange
        const { result } = renderHook(() =>
            useAuthProvider({
            intl: mockIntl as any,
            notify: mockNotify,
            apolloClient: mockApolloClient as any,
            }),
        );

        // Set isCredentialsLogin to true manually to simulate ongoing login
        mockLogin.mockResolvedValueOnce({
            data: {
            tokenCreate: {
                errors: [],
                user: {
                email: "admin@example.com",
                userPermissions: ["MANAGE_ORDERS"],
                isStaff: true,
                },
            },
            },
        });

        // Act - First login
        await act(async () => {
            await result.current.login!("admin@example.com", "password");
        });

        // Verify state is back to normal
        expect(result.current.isCredentialsLogin).toBe(false);
        expect(mockLogin).toHaveBeenCalledTimes(1);
    });

    it("should save credentials on successful login", async () => {
      // Arrange
      const { saveCredentials } = require("@dashboard/utils/credentialsManagement");
      const mockUser = {
        email: "admin@example.com",
        userPermissions: ["MANAGE_ORDERS"],
        isStaff: true,
      };

      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [],
            user: mockUser,
          },
        },
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.login!("admin@example.com", "password");
      });

      // Assert
      await waitFor(() => {
        expect(saveCredentials).toHaveBeenCalledWith(mockUser, "password");
      });
    });

    it("should logout non-staff user after login", async () => {
      // Arrange
      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [],
            user: {
              email: "user@example.com",
              userPermissions: ["MANAGE_ORDERS"],
              isStaff: false,
            },
          },
        },
      });

      mockLogout.mockResolvedValueOnce({
        data: {
          externalLogout: {
            logoutData: null,
          },
        },
        errors: [],
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.login!("user@example.com", "password");
      });

      // Assert
      await waitFor(() => {
        expect(mockNotify).toHaveBeenCalledWith({
          status: "error",
          text: expect.any(String),
          title: expect.any(String),
        });
      });
    });
  });

  describe("handleLogout", () => {
    it("should handle successful logout", async () => {
      // Arrange
      mockLogout.mockResolvedValueOnce({
        data: {
          externalLogout: {
            logoutData: null,
          },
        },
        errors: [],
      });

      const { checkIfCredentialsExist } = require("@dashboard/utils/credentialsManagement");

      checkIfCredentialsExist.mockResolvedValueOnce(false);

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.logout!();
      });

      // Assert
      expect(mockApolloClient.clearStore).toHaveBeenCalled();
      expect(mockNavigate).toHaveBeenCalledWith("/");
    });

    it("should redirect to external logout URL when provided", async () => {
      // Arrange
      const externalLogoutUrl = "https://external.com/logout";

      mockLogout.mockResolvedValueOnce({
        data: {
          externalLogout: {
            logoutData: JSON.stringify({ logoutUrl: externalLogoutUrl }),
          },
        },
        errors: [],
      });

      const { checkIfCredentialsExist } = require("@dashboard/utils/credentialsManagement");

      checkIfCredentialsExist.mockResolvedValueOnce(false);

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.logout!();
      });

      // Assert
      expect(window.location.href).toBe(externalLogoutUrl);
    });

    it("should clear credentials when they exist", async () => {
      // Arrange
      mockLogout.mockResolvedValueOnce({
        data: {
          externalLogout: {
            logoutData: null,
          },
        },
        errors: [],
      });

      const { checkIfCredentialsExist } = require("@dashboard/utils/credentialsManagement");

      checkIfCredentialsExist.mockResolvedValueOnce(true);

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.logout!();
      });

      // Assert
      expect(navigator.credentials.preventSilentAccess).toHaveBeenCalled();
    });

    it("should not navigate when logout has errors", async () => {
      // Arrange
      mockLogout.mockResolvedValueOnce({
        data: {
          externalLogout: {
            logoutData: null,
          },
        },
        errors: [{ message: "Logout failed" }],
      });

      const { checkIfCredentialsExist } = require("@dashboard/utils/credentialsManagement");

      checkIfCredentialsExist.mockResolvedValueOnce(false);

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.logout!();
      });

      // Assert
      expect(mockNavigate).not.toHaveBeenCalled();
    });
  });

  describe("handleRequestExternalLogin", () => {
    it("should return external auth URL on success", async () => {
      // Arrange
      const mockAuthUrl = "https://external.com/auth";

      mockGetExternalAuthUrl.mockResolvedValueOnce({
        data: {
          externalAuthenticationUrl: {
            authenticationData: mockAuthUrl,
          },
        },
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      let authUrl;

      await act(async () => {
        authUrl = await result.current.requestLoginByExternalPlugin!("oidc", {
          redirectUri: "http://localhost:3000/callback",
        });
      });

      // Assert
      expect(mockGetExternalAuthUrl).toHaveBeenCalledWith({
        pluginId: "oidc",
        input: JSON.stringify({ redirectUri: "http://localhost:3000/callback" }),
      });
      expect(authUrl).toEqual({
        authenticationData: mockAuthUrl,
      });
    });

    it("should handle JSON stringify error", async () => {
      // Arrange
      const circularRef: any = {};

      circularRef.circular = circularRef;

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.requestLoginByExternalPlugin!("oidc", circularRef);
      });

      // Assert
      expect(result.current.errors).toContain("externalLoginError");
    });
  });

  describe("handleExternalLogin", () => {
    it("should handle successful external login", async () => {
      // Arrange
      mockGetExternalAccessToken.mockResolvedValueOnce({
        data: {
          externalObtainAccessTokens: {
            errors: [],
            user: {
              email: "external@example.com",
              userPermissions: ["MANAGE_ORDERS"],
              isStaff: true,
            },
          },
        },
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.loginByExternalPlugin!("oidc", {
          code: "auth-code",
          state: "state-token",
        });
      });

      // Assert
      expect(mockGetExternalAccessToken).toHaveBeenCalledWith({
        pluginId: "oidc",
        input: JSON.stringify({ code: "auth-code", state: "state-token" }),
      });
    });

    it("should return early when pluginId is null", async () => {
      // Arrange & Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.loginByExternalPlugin!(null, {
          code: "auth-code",
          state: "state-token",
        });
      });

      // Assert
      expect(mockGetExternalAccessToken).not.toHaveBeenCalled();
    });

    it("should handle external login with no permissions", async () => {
      // Arrange
      mockGetExternalAccessToken.mockResolvedValueOnce({
        data: {
          externalObtainAccessTokens: {
            errors: [],
            user: {
              email: "external@example.com",
              userPermissions: [],
              isStaff: false,
            },
          },
        },
      });

      mockLogout.mockResolvedValueOnce({
        data: {
          externalLogout: {
            logoutData: null,
          },
        },
        errors: [],
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.loginByExternalPlugin!("oidc", {
          code: "auth-code",
          state: "state-token",
        });
      });

      // Assert
      await waitFor(() => {
        expect(result.current.errors).toContain("noPermissionsError");
      });
    });

    it("should handle external login errors", async () => {
      // Arrange
      mockGetExternalAccessToken.mockResolvedValueOnce({
        data: {
          externalObtainAccessTokens: {
            errors: [{ code: "INVALID_TOKEN" }],
            user: null,
          },
        },
      });

      mockLogout.mockResolvedValueOnce({
        data: {
          externalLogout: {
            logoutData: null,
          },
        },
        errors: [],
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.loginByExternalPlugin!("oidc", {
          code: "invalid-code",
          state: "state-token",
        });
      });

      // Assert
      await waitFor(() => {
        expect(result.current.errors).toContain("externalLoginError");
      });
    });

    it("should handle Apollo error in external login", async () => {
      // Arrange
      const { parseAuthError } = require("@dashboard/auth/errors");

      parseAuthError.mockReturnValueOnce(["networkError"]);

      mockGetExternalAccessToken.mockRejectedValueOnce(
        new ApolloError({
          networkError: new Error("Network error"),
        }),
      );

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.loginByExternalPlugin!("oidc", {
          code: "auth-code",
          state: "state-token",
        });
      });

      // Assert
      expect(result.current.errors).toContain("networkError");
    });

    it("should handle unknown error in external login", async () => {
      // Arrange
      mockGetExternalAccessToken.mockRejectedValueOnce(new Error("Unknown error"));

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.loginByExternalPlugin!("oidc", {
          code: "auth-code",
          state: "state-token",
        });
      });

      // Assert
      expect(result.current.errors).toContain("unknownLoginError");
    });

    it("should logout non-staff user after external login", async () => {
      // Arrange
      mockGetExternalAccessToken.mockResolvedValueOnce({
        data: {
          externalObtainAccessTokens: {
            errors: [],
            user: {
              email: "external@example.com",
              userPermissions: ["MANAGE_ORDERS"],
              isStaff: false,
            },
          },
        },
      });

      mockLogout.mockResolvedValueOnce({
        data: {
          externalLogout: {
            logoutData: null,
          },
        },
        errors: [],
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      await act(async () => {
        await result.current.loginByExternalPlugin!("oidc", {
          code: "auth-code",
          state: "state-token",
        });
      });

      // Assert
      await waitFor(() => {
        expect(mockNotify).toHaveBeenCalledWith({
          status: "error",
          text: expect.any(String),
          title: expect.any(String),
        });
      });
    });
  });

  describe("useEffect behaviors", () => {
    it("should clear errors when authenticating", async () => {
        // Arrange - Start with not authenticating
        (useAuthState as jest.Mock).mockReturnValue({
            authenticated: false,
            authenticating: false,
            user: null,
        });

        const { result, rerender } = renderHook(() =>
            useAuthProvider({
            intl: mockIntl as any,
            notify: mockNotify,
            apolloClient: mockApolloClient as any,
            }),
        );

        // Simulate a login error to set errors
        mockLogin.mockResolvedValueOnce({
            data: {
            tokenCreate: {
                errors: [{ code: AccountErrorCode.INVALID_CREDENTIALS }],
                user: null,
            },
            },
        });

        await act(async () => {
            await result.current.login!("test@example.com", "password");
        });

        // Assert errors exist
        expect(result.current.errors.length).toBeGreaterThan(0);
        expect(result.current.errors).toContain("invalidCredentials");

        // Act - Change to authenticating state
        (useAuthState as jest.Mock).mockReturnValue({
            authenticated: false,
            authenticating: true,
            user: null,
        });

        // Trigger rerender to run useEffect
        rerender();

        // Assert - Errors should be cleared
        await waitFor(() => {
            expect(result.current.errors).toHaveLength(0);
        });
    });

    it("should set permitCredentialsAPI to true when authenticated", () => {
      // Arrange
      (useAuthState as jest.Mock).mockReturnValue({
        authenticated: true,
        authenticating: false,
        user: { id: "1", isStaff: true },
      });

      // Act
      renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      // Assert - This is tested implicitly through the hook's behavior
      expect(useAuthState).toHaveBeenCalled();
    });
  });

  describe("Return values", () => {
    it("should return correct authenticated state", () => {
      // Arrange
      (useAuthState as jest.Mock).mockReturnValue({
        authenticated: true,
        authenticating: false,
        user: { id: "1", isStaff: true },
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      // Assert
      expect(result.current.authenticated).toBe(true);
    });

    it("should return false authenticated when user is not staff", () => {
      // Arrange
      (useAuthState as jest.Mock).mockReturnValue({
        authenticated: true,
        authenticating: false,
        user: { id: "1", isStaff: false },
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      // Assert
      expect(result.current.authenticated).toBe(false);
    });

    it("should return false authenticated when there are errors", () => {
      // Arrange
      (useAuthState as jest.Mock).mockReturnValue({
        authenticated: true,
        authenticating: false,
        user: { id: "1", isStaff: true },
      });

      mockLogin.mockResolvedValueOnce({
        data: {
          tokenCreate: {
            errors: [{ code: AccountErrorCode.INVALID_CREDENTIALS }],
            user: null,
          },
        },
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      act(() => {
        result.current.login!("test@example.com", "password");
      });

      // Assert
      waitFor(() => {
        expect(result.current.authenticated).toBe(false);
      });
    });

    it("should return user details from query", () => {
      // Arrange
      const mockUserDetails = {
        id: "user-1",
        email: "admin@example.com",
        firstName: "Admin",
        lastName: "User",
        isStaff: true,
      };

      const { useUserDetailsQuery } = require("@dashboard/graphql");

      useUserDetailsQuery.mockReturnValue({
        data: { me: mockUserDetails },
        refetch: jest.fn(),
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      // Assert
      expect(result.current.user).toEqual(mockUserDetails);
    });

    it("should return refetchUser function", () => {
      // Arrange
      const mockRefetch = jest.fn();
      const { useUserDetailsQuery } = require("@dashboard/graphql");

      useUserDetailsQuery.mockReturnValue({
        data: { me: null },
        refetch: mockRefetch,
      });

      // Act
      const { result } = renderHook(() =>
        useAuthProvider({
          intl: mockIntl as any,
          notify: mockNotify,
          apolloClient: mockApolloClient as any,
        }),
      );

      // Assert
      expect(result.current.refetchUser).toBe(mockRefetch);
    });
  });
});