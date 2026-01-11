import { act, renderHook } from "@testing-library/react-hooks";
import { useAuthProvider } from "./useAuthProvider";
import { useAuth, useAuthState } from "@saleor/sdk";
import { useUserDetailsQuery } from "@dashboard/graphql";
import useLocalStorage from "@dashboard/hooks/useLocalStorage";
import useNavigator from "@dashboard/hooks/useNavigator";
import { parseAuthError } from "../errors";
import {
  checkIfCredentialsExist,
  login as loginWithCredentialsManagementAPI,
  saveCredentials,
} from "@dashboard/utils/credentialsManagement";
import { getAppMountUriForRedirect } from "@dashboard/utils/urls";

jest.mock("@saleor/sdk", () => ({
  useAuth: jest.fn(),
  useAuthState: jest.fn(),
}));

jest.mock("@dashboard/graphql", () => ({
  useUserDetailsQuery: jest.fn(),
}));

jest.mock("@dashboard/hooks/useLocalStorage", () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock("@dashboard/hooks/useNavigator", () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock("../errors", () => ({
  parseAuthError: jest.fn(() => []),
}));

jest.mock("@dashboard/utils/credentialsManagement", () => ({
  checkIfCredentialsExist: jest.fn(),
  isSupported: true,
  login: jest.fn(),
  saveCredentials: jest.fn(),
}));

jest.mock("@dashboard/utils/urls", () => ({
  getAppMountUriForRedirect: jest.fn(() => "/"),
}));

jest.mock("@dashboard/config", () => ({
  DEMO_MODE: false,
}));

const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockedUseAuthState = useAuthState as jest.MockedFunction<typeof useAuthState>;
const mockedUseUserDetailsQuery =
  useUserDetailsQuery as jest.MockedFunction<typeof useUserDetailsQuery>;
const mockedUseLocalStorage = useLocalStorage as jest.MockedFunction<typeof useLocalStorage>;
const mockedUseNavigator = useNavigator as jest.MockedFunction<typeof useNavigator>;
const mockedParseAuthError = parseAuthError as jest.MockedFunction<typeof parseAuthError>;
const mockedLoginWithCredentialsAPI =
  loginWithCredentialsManagementAPI as jest.MockedFunction<
    typeof loginWithCredentialsManagementAPI
  >;
const mockedSaveCredentials = saveCredentials as jest.MockedFunction<typeof saveCredentials>;
const mockedCheckIfCredentialsExist =
  checkIfCredentialsExist as jest.MockedFunction<typeof checkIfCredentialsExist>;
const mockedGetAppMountUriForRedirect =
  getAppMountUriForRedirect as jest.MockedFunction<typeof getAppMountUriForRedirect>;

describe("useAuthProvider", () => {
  const createBaseAuthMocks = () => {
    const login = jest.fn();
    const logout = jest.fn().mockResolvedValue(undefined);
    const getExternalAuthUrl = jest.fn();
    const getExternalAccessToken = jest.fn();

    mockedUseAuth.mockReturnValue({
      login,
      logout,
      getExternalAuthUrl,
      getExternalAccessToken,
    } as any);

    return { login, logout, getExternalAuthUrl, getExternalAccessToken };
  };

  const createBaseParams = () => {
    const intl = { formatMessage: jest.fn((m: any) => m.id || m.defaultMessage) } as any;
    const notify = jest.fn() as any;
    const apolloClient = { clearStore: jest.fn() } as any;

    return { intl, notify, apolloClient };
  };

  beforeEach(() => {
    jest.resetAllMocks();

    mockedUseAuthState.mockReturnValue({
      authenticated: true,
      authenticating: false,
      user: { isStaff: true },
    } as any);
    mockedUseLocalStorage.mockReturnValue([null, jest.fn()] as any);
    mockedUseUserDetailsQuery.mockReturnValue({
      data: { me: { id: "u1" } },
      refetch: jest.fn(),
    } as any);
    mockedCheckIfCredentialsExist.mockResolvedValue(false as any);
    mockedUseNavigator.mockReturnValue(jest.fn() as any);
  });

  it("returns user details and flags based on auth state", () => {
    createBaseAuthMocks();
    const { intl, notify, apolloClient } = createBaseParams();

    const userDetailsRefetch = jest.fn();
    mockedUseUserDetailsQuery.mockReturnValue({
      data: { me: { id: "user-1" } },
      refetch: userDetailsRefetch,
    } as any);

    const { result } = renderHook(() => useAuthProvider({ intl, notify, apolloClient }));

    expect(mockedUseUserDetailsQuery).toHaveBeenCalledWith({
      client: apolloClient,
      skip: false,
      fetchPolicy: "cache-and-network",
    });

    expect(result.current.user).toEqual({ id: "user-1" });
    expect(result.current.authenticated).toBe(true);
    expect(result.current.authenticating).toBe(false);
    expect(result.current.isCredentialsLogin).toBe(false);
    expect(result.current.errors).toEqual([]);
    expect(result.current.refetchUser).toBe(userDetailsRefetch);
  });

  it("calls credentials management API login when unauthenticated and allowed", async () => {
    createBaseAuthMocks();
    const { intl, notify, apolloClient } = createBaseParams();

    mockedUseAuthState.mockReturnValue({
      authenticated: false,
      authenticating: false,
      user: null,
    } as any);

    const { result } = renderHook(() => useAuthProvider({ intl, notify, apolloClient }));

    expect(result.current).toBeDefined();
    expect(mockedLoginWithCredentialsAPI).toHaveBeenCalledTimes(1);
    expect(typeof mockedLoginWithCredentialsAPI.mock.calls[0][0]).toBe("function");
  });

  it("login calls SDK login and saves credentials on success", async () => {
    const { intl, notify, apolloClient } = createBaseParams();

    const loginMock = jest.fn().mockResolvedValue({
      data: {
        tokenCreate: {
          user: {
            id: "user-1",
            email: "john@example.com",
            firstName: "John",
            lastName: "Doe",
            isStaff: true,
            userPermissions: ["MANAGE_STAFF"],
          },
          errors: [],
        },
      },
    } as any);

    const logoutMock = jest.fn().mockResolvedValue(undefined);
    const getExternalAuthUrl = jest.fn();
    const getExternalAccessToken = jest.fn();

    mockedUseAuth.mockReturnValue({
      login: loginMock,
      logout: logoutMock,
      getExternalAuthUrl,
      getExternalAccessToken,
    } as any);

    mockedUseAuthState.mockReturnValue({
      authenticated: false,
      authenticating: false,
      user: { isStaff: true },
    } as any);

    const { result } = renderHook(() => useAuthProvider({ intl, notify, apolloClient }));

    await act(async () => {
      await result.current.login!("john@example.com", "secret");
    });

    expect(loginMock).toHaveBeenCalledWith({
      email: "john@example.com",
      password: "secret",
      includeDetails: false,
    });

    expect(mockedSaveCredentials).toHaveBeenCalledWith(
      expect.objectContaining({ email: "john@example.com" }),
      "secret",
    );
    expect(result.current.errors).toEqual([]);
  });

  it("requestLoginByExternalPlugin sets externalLoginError when input cannot be stringified", async () => {
    createBaseAuthMocks();
    const { intl, notify, apolloClient } = createBaseParams();

    const circular: any = {};
    circular.self = circular;

    const { result } = renderHook(() => useAuthProvider({ intl, notify, apolloClient }));

    await act(async () => {
      await result.current.requestLoginByExternalPlugin!("plugin", circular);
    });

    expect(result.current.errors).toContain("externalLoginError");
  });

  it("loginByExternalPlugin returns early when pluginId is null", async () => {
    const { intl, notify, apolloClient } = createBaseParams();

    const login = jest.fn();
    const logout = jest.fn().mockResolvedValue(undefined);
    const getExternalAuthUrl = jest.fn();
    const getExternalAccessToken = jest.fn();

    mockedUseAuth.mockReturnValue({
      login,
      logout,
      getExternalAuthUrl,
      getExternalAccessToken,
    } as any);

    const { result } = renderHook(() => useAuthProvider({ intl, notify, apolloClient }));

    await act(async () => {
      await result.current.loginByExternalPlugin!(null, {
        code: "code",
        state: "state",
      } as any);
    });

    expect(getExternalAccessToken).not.toHaveBeenCalled();
    expect(result.current.errors).toEqual([]);
  });
});
