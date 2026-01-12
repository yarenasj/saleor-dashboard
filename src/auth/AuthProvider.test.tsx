import { useApolloClient } from "@apollo/client";
import useNotifier from "@dashboard/hooks/useNotifier";
import { render } from "@testing-library/react";
import React from "react";
import { IntlProvider } from "react-intl";

import { UserContext } from "./";
import AuthProvider from "./AuthProvider";
import { useAuthProvider } from "./hooks/useAuthProvider";

jest.mock("@apollo/client");
jest.mock("@dashboard/hooks/useNotifier");
jest.mock("./hooks/useAuthProvider");

describe("AuthProvider", () => {
  const mockApolloClient = {} as any;
  const mockNotify = jest.fn();
  const mockAuthProvider = {
    login: jest.fn(),
    logout: jest.fn(),
    authenticated: false,
    authenticating: false,
    user: null,
    errors: [],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useApolloClient as jest.Mock).mockReturnValue(mockApolloClient);
    (useNotifier as jest.Mock).mockReturnValue(mockNotify);
    (useAuthProvider as jest.Mock).mockReturnValue(mockAuthProvider);
  });

  it("should render children", () => {
    const { getByText } = render(
      <IntlProvider locale="en">
        <AuthProvider>
          <div>Test Child</div>
        </AuthProvider>
      </IntlProvider>,
    );

    expect(getByText("Test Child")).toBeInTheDocument();
  });

  it("should provide auth context to children", () => {
    let contextValue: any;

    const TestComponent = () => {
      contextValue = React.useContext(UserContext);

      return <div>Test</div>;
    };

    render(
      <IntlProvider locale="en">
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      </IntlProvider>,
    );

    expect(contextValue).toBe(mockAuthProvider);
  });

  it("should call useAuthProvider with correct params", () => {
    render(
      <IntlProvider locale="en">
        <AuthProvider>
          <div>Test</div>
        </AuthProvider>
      </IntlProvider>,
    );

    expect(useAuthProvider).toHaveBeenCalledWith({
      intl: expect.any(Object),
      notify: mockNotify,
      apolloClient: mockApolloClient,
    });
  });

  it("should pass apollo client to useAuthProvider", () => {
    render(
      <IntlProvider locale="en">
        <AuthProvider>
          <div>Test</div>
        </AuthProvider>
      </IntlProvider>,
    );

    const callArgs = (useAuthProvider as jest.Mock).mock.calls[0][0];

    expect(callArgs.apolloClient).toBe(mockApolloClient);
  });

  it("should pass notify function to useAuthProvider", () => {
    render(
      <IntlProvider locale="en">
        <AuthProvider>
          <div>Test</div>
        </AuthProvider>
      </IntlProvider>,
    );

    const callArgs = (useAuthProvider as jest.Mock).mock.calls[0][0];

    expect(callArgs.notify).toBe(mockNotify);
  });
});
