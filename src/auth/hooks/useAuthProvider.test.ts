import { ApolloClient } from "@apollo/client";
import { IMessageContext } from "@dashboard/components/messages";
import { renderHook } from "@testing-library/react-hooks";
import { IntlShape } from "react-intl";

import { useAuthProvider } from "./useAuthProvider";

jest.mock("@saleor/sdk", () => ({
  useAuth: jest.fn(() => ({
    login: jest.fn(),
    getExternalAuthUrl: jest.fn(),
    getExternalAccessToken: jest.fn(),
    logout: jest.fn(),
  })),
  useAuthState: jest.fn(() => ({
    authenticated: false,
    authenticating: false,
    user: null,
  })),
}));
jest.mock("@dashboard/hooks/useLocalStorage", () => jest.fn(() => [null, jest.fn()]));
jest.mock("@dashboard/hooks/useNavigator", () => jest.fn(() => jest.fn()));
jest.mock("@dashboard/graphql", () => ({
  useUserDetailsQuery: jest.fn(() => ({
    data: null,
    refetch: jest.fn(),
  })),
}));
jest.mock("@dashboard/utils/credentialsManagement", () => ({
  checkIfCredentialsExist: jest.fn(() => Promise.resolve(false)),
  isSupported: false,
  login: jest.fn(),
  saveCredentials: jest.fn(),
}));
jest.mock("@dashboard/utils/urls", () => ({
  getAppMountUriForRedirect: jest.fn(() => "/"),
}));
jest.mock("../errors", () => ({
  parseAuthError: jest.fn(() => []),
}));
jest.mock("../utils", () => ({
  displayDemoMessage: jest.fn(),
}));

describe("useAuthProvider", () => {
  const mockIntl = {
    formatMessage: jest.fn((msg) => msg.defaultMessage || msg.id),
  } as unknown as IntlShape;
  const mockNotify = jest.fn() as unknown as IMessageContext;
  const mockApolloClient = {
    clearStore: jest.fn(),
  } as unknown as ApolloClient<any>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return auth provider context", () => {
    const { result } = renderHook(() =>
      useAuthProvider({
        intl: mockIntl,
        notify: mockNotify,
        apolloClient: mockApolloClient,
      }),
    );

    expect(result.current).toHaveProperty("login");
    expect(result.current).toHaveProperty("logout");
    expect(result.current).toHaveProperty("requestLoginByExternalPlugin");
    expect(result.current).toHaveProperty("loginByExternalPlugin");
    expect(result.current).toHaveProperty("authenticated");
    expect(result.current).toHaveProperty("authenticating");
    expect(result.current).toHaveProperty("user");
    expect(result.current).toHaveProperty("errors");
  });

  it("should initialize with not authenticated state", () => {
    const { result } = renderHook(() =>
      useAuthProvider({
        intl: mockIntl,
        notify: mockNotify,
        apolloClient: mockApolloClient,
      }),
    );

    expect(result.current.authenticated).toBe(false);
    expect(result.current.authenticating).toBe(false);
  });

  it("should initialize with empty errors", () => {
    const { result } = renderHook(() =>
      useAuthProvider({
        intl: mockIntl,
        notify: mockNotify,
        apolloClient: mockApolloClient,
      }),
    );

    expect(result.current.errors).toEqual([]);
  });

  it("should have login function", () => {
    const { result } = renderHook(() =>
      useAuthProvider({
        intl: mockIntl,
        notify: mockNotify,
        apolloClient: mockApolloClient,
      }),
    );

    expect(typeof result.current.login).toBe("function");
  });

  it("should have logout function", () => {
    const { result } = renderHook(() =>
      useAuthProvider({
        intl: mockIntl,
        notify: mockNotify,
        apolloClient: mockApolloClient,
      }),
    );

    expect(typeof result.current.logout).toBe("function");
  });

  it("should have requestLoginByExternalPlugin function", () => {
    const { result } = renderHook(() =>
      useAuthProvider({
        intl: mockIntl,
        notify: mockNotify,
        apolloClient: mockApolloClient,
      }),
    );

    expect(typeof result.current.requestLoginByExternalPlugin).toBe("function");
  });

  it("should have loginByExternalPlugin function", () => {
    const { result } = renderHook(() =>
      useAuthProvider({
        intl: mockIntl,
        notify: mockNotify,
        apolloClient: mockApolloClient,
      }),
    );

    expect(typeof result.current.loginByExternalPlugin).toBe("function");
  });

  it("should have refetchUser function", () => {
    const { result } = renderHook(() =>
      useAuthProvider({
        intl: mockIntl,
        notify: mockNotify,
        apolloClient: mockApolloClient,
      }),
    );

    expect(result.current.refetchUser).toBeDefined();
  });

  it("should initialize isCredentialsLogin as false", () => {
    const { result } = renderHook(() =>
      useAuthProvider({
        intl: mockIntl,
        notify: mockNotify,
        apolloClient: mockApolloClient,
      }),
    );

    expect(result.current.isCredentialsLogin).toBe(false);
  });
});
