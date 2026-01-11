import { useApolloClient } from "@apollo/client";
import AuthProvider from "@dashboard/auth/AuthProvider";
import { useAuthProvider } from "@dashboard/auth/hooks/useAuthProvider";
import useNotifier from "@dashboard/hooks/useNotifier";
import { render, screen } from "@testing-library/react";
import React, { useContext } from "react";
import { useIntl } from "react-intl";

import { UserContext } from "./";

jest.mock("@apollo/client", () => {
  const actual = jest.requireActual("@apollo/client");

  return {
    __esModule: true,
    ...actual,
    useApolloClient: jest.fn(),
  };
});

jest.mock("@dashboard/hooks/useNotifier", () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock("react-intl", () => {
  const actualIntl = jest.requireActual("react-intl") as typeof import("react-intl");

  return {
    __esModule: true,
    ...actualIntl,
    useIntl: jest.fn(),
  };
});

jest.mock("@dashboard/auth/hooks/useAuthProvider", () => ({
  useAuthProvider: jest.fn(),
}));

const mockedUseApolloClient = useApolloClient as jest.MockedFunction<typeof useApolloClient>;
const mockedUseNotifier = useNotifier as jest.MockedFunction<typeof useNotifier>;
const mockedUseIntl = useIntl as jest.MockedFunction<typeof useIntl>;
const mockedUseAuthProvider = useAuthProvider as jest.MockedFunction<typeof useAuthProvider>;

const TestConsumer = () => {
  const value = useContext(UserContext as React.Context<any>);

  return <div data-test-id="context-value">{value?.token}</div>;
};

describe("AuthProvider", () => {
  it("provides auth context value from useAuthProvider to children", () => {
    const apolloClient = {} as any;
    const notify = jest.fn() as any;
    const intl = { formatMessage: jest.fn() } as any;

    mockedUseApolloClient.mockReturnValue(apolloClient);
    mockedUseNotifier.mockReturnValue(notify);
    mockedUseIntl.mockReturnValue(intl);

    mockedUseAuthProvider.mockReturnValue({ token: "123" } as any);

    render(
      <AuthProvider>
        <TestConsumer />
      </AuthProvider>,
    );

    expect(mockedUseAuthProvider).toHaveBeenCalledWith({
      intl,
      notify,
      apolloClient,
    });

    expect(screen.getByTestId("context-value")).toHaveTextContent("123");
  });
});
