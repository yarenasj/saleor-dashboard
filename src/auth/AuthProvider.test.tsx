/* eslint-disable @typescript-eslint/no-require-imports */
import { ApolloClient } from "@apollo/client";
import { renderHook } from "@testing-library/react-hooks";
import React from "react";

import { UserContext } from "./";
import AuthProvider from "./AuthProvider";
import { useAuthProvider } from "./hooks/useAuthProvider";

// Mock dependencies
jest.mock("@apollo/client", () => ({
  useApolloClient: jest.fn(),
  gql: jest.fn(x => x),
  ApolloClient: jest.fn(),
  InMemoryCache: jest.fn(),
  ApolloProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

jest.mock("@dashboard/hooks/useNotifier", () => jest.fn());

jest.mock("react-intl", () => ({
  useIntl: jest.fn(() => ({
    formatMessage: jest.fn(x => x.defaultMessage),
  })),
  defineMessages: jest.fn(x => x),
  FormattedMessage: ({ defaultMessage }: { defaultMessage: string }) => <>{defaultMessage}</>,
  IntlProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

jest.mock("./hooks/useAuthProvider", () => ({
  useAuthProvider: jest.fn(),
}));

const mockApolloClient = {
  clearStore: jest.fn(),
  query: jest.fn(),
  mutate: jest.fn(),
} as unknown as ApolloClient<any>;

const mockNotify = jest.fn();

const mockAuthProviderValue = {
  login: jest.fn(),
  requestLoginByExternalPlugin: jest.fn(),
  loginByExternalPlugin: jest.fn(),
  logout: jest.fn(),
  authenticating: false,
  isCredentialsLogin: false,
  authenticated: true,
  user: {
    id: "user-1",
    email: "admin@example.com",
    firstName: "Admin",
    lastName: "User",
    isStaff: true,
  },
  refetchUser: jest.fn(),
  errors: [],
};

describe("AuthProvider", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    const { useApolloClient } = require("@apollo/client");
    const useNotifier = require("@dashboard/hooks/useNotifier");

    useApolloClient.mockReturnValue(mockApolloClient);
    useNotifier.mockReturnValue(mockNotify);
    (useAuthProvider as jest.Mock).mockReturnValue(mockAuthProviderValue);
  });

  describe("Provider Setup", () => {
    it("should render children successfully", () => {
      // Arrange & Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current).toBeDefined();
    });

    it("should provide auth context value from useAuthProvider", () => {
      // Arrange & Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current).toEqual(mockAuthProviderValue);
      expect(result.current.authenticated).toBe(true);
      expect(result.current.user?.email).toBe("admin@example.com");
    });

    it("should call useAuthProvider with correct dependencies", () => {
      // Arrange & Act
      renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(useAuthProvider).toHaveBeenCalledTimes(1);
      expect(useAuthProvider).toHaveBeenCalledWith({
        intl: expect.objectContaining({
          formatMessage: expect.any(Function),
        }),
        notify: mockNotify,
        apolloClient: mockApolloClient,
      });
    });
  });

  describe("Context Value", () => {
    it("should provide login function", () => {
      // Arrange & Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current.login).toBeDefined();
      expect(typeof result.current.login).toBe("function");
    });

    it("should provide logout function", () => {
      // Arrange & Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current.logout).toBeDefined();
      expect(typeof result.current.logout).toBe("function");
    });

    it("should provide external authentication functions", () => {
      // Arrange & Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current.requestLoginByExternalPlugin).toBeDefined();
      expect(result.current.loginByExternalPlugin).toBeDefined();
      expect(typeof result.current.requestLoginByExternalPlugin).toBe("function");
      expect(typeof result.current.loginByExternalPlugin).toBe("function");
    });

    it("should provide authentication state", () => {
      // Arrange & Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current.authenticating).toBe(false);
      expect(result.current.authenticated).toBe(true);
      expect(result.current.isCredentialsLogin).toBe(false);
    });

    it("should provide user details", () => {
      // Arrange & Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current.user).toBeDefined();
      expect(result.current.user?.id).toBe("user-1");
      expect(result.current.user?.email).toBe("admin@example.com");
      expect(result.current.user?.isStaff).toBe(true);
    });

    it("should provide refetchUser function", () => {
      // Arrange & Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current.refetchUser).toBeDefined();
      expect(typeof result.current.refetchUser).toBe("function");
    });

    it("should provide errors array", () => {
      // Arrange & Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current.errors).toBeDefined();
      expect(Array.isArray(result.current.errors)).toBe(true);
      expect(result.current.errors).toHaveLength(0);
    });
  });

  describe("Unauthenticated State", () => {
    it("should handle unauthenticated state", () => {
      // Arrange
      (useAuthProvider as jest.Mock).mockReturnValue({
        ...mockAuthProviderValue,
        authenticated: false,
        user: null,
      });

      // Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current.authenticated).toBe(false);
      expect(result.current.user).toBeNull();
    });

    it("should handle authenticating state", () => {
      // Arrange
      (useAuthProvider as jest.Mock).mockReturnValue({
        ...mockAuthProviderValue,
        authenticating: true,
        authenticated: false,
      });

      // Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current.authenticating).toBe(true);
      expect(result.current.authenticated).toBe(false);
    });
  });

  describe("Error Handling", () => {
    it("should provide errors when authentication fails", () => {
      // Arrange
      const expectedErrors = ["invalidCredentials", "loginError"];

      (useAuthProvider as jest.Mock).mockReturnValue({
        ...mockAuthProviderValue,
        authenticated: false,
        errors: expectedErrors,
      });

      // Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current.errors).toEqual(expectedErrors);
      expect(result.current.errors).toHaveLength(2);
    });

    it("should handle credentials login state", () => {
      // Arrange
      (useAuthProvider as jest.Mock).mockReturnValue({
        ...mockAuthProviderValue,
        isCredentialsLogin: true,
      });

      // Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(result.current.isCredentialsLogin).toBe(true);
    });
  });

  describe("Multiple Children", () => {
    it("should render multiple children successfully", () => {
      // Arrange
      const Child1 = () => <div>Child 1</div>;
      const Child2 = () => <div>Child 2</div>;

      // Act
      const { result } = renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => (
          <AuthProvider>
            <Child1 />
            <Child2 />
            {children}
          </AuthProvider>
        ),
      });

      // Assert
      expect(result.current).toEqual(mockAuthProviderValue);
    });
  });

  describe("Hook Dependencies", () => {
    it("should use ApolloClient from useApolloClient hook", () => {
      // Arrange
      const { useApolloClient } = require("@apollo/client");

      // Act
      renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(useApolloClient).toHaveBeenCalledTimes(1);
    });

    it("should use notify from useNotifier hook", () => {
      // Arrange
      const useNotifier = require("@dashboard/hooks/useNotifier");

      // Act
      renderHook(() => React.useContext(UserContext), {
        wrapper: ({ children }) => <AuthProvider>{children}</AuthProvider>,
      });

      // Assert
      expect(useNotifier).toHaveBeenCalledTimes(1);
    });
  });
});