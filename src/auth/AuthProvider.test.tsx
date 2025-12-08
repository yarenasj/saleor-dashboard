import { render, screen } from "@testing-library/react";
import React, { useContext } from "react";

// Mocks de hooks externos y custom
jest.mock("@apollo/client", () => ({
  useApolloClient: jest.fn(() => "MOCK_CLIENT"),
  gql: jest.fn(str => str),
}));
jest.mock("@dashboard/hooks/useNotifier", () => jest.fn(() => "MOCK_NOTIFY"));
jest.mock("react-intl", () => ({
  useIntl: jest.fn(() => "MOCK_INTL"),
  defineMessages: jest.fn(x => x),
  FormattedMessage: ({ defaultMessage }: { defaultMessage: string }) => <>{defaultMessage}</>,
}));
jest.mock("./hooks/useAuthProvider", () => ({
  useAuthProvider: jest.fn(),
}));

import { UserContext } from "./";
import AuthProvider from "./AuthProvider";
import { useAuthProvider } from "./hooks/useAuthProvider";

// Valor mock para UserContext (simula todas las funciones/valores conocidos)
const mockUserContextValue = {
  login: jest.fn(),
  loginByExternalPlugin: jest.fn(),
  logout: jest.fn(),
  requestLoginByExternalPlugin: jest.fn(),
  user: { email: "test@example.com", id: "1" },
  authenticating: false,
  isCredentialsLogin: false,
  authenticated: true,
  errors: [],
  refetchUser: jest.fn(),
};

describe("AuthProvider", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useAuthProvider as jest.Mock).mockReturnValue(mockUserContextValue);
  });

  it("provides value from useAuthProvider to UserContext.Provider", () => {
    // Arrange: child accede al contexto
    const Consumer: React.FC = () => {
      const value = useContext(UserContext);

      return <div>{value.user?.email}</div>;
    };

    // Act
    render(
      <AuthProvider>
        <Consumer />
      </AuthProvider>,
    );

    // Assert
    expect(screen.getByText("test@example.com")).toBeInTheDocument();
    // Opcional: verifica que hooks hayan sido llamados
    expect(useAuthProvider).toHaveBeenCalledWith({
      intl: "MOCK_INTL",
      notify: "MOCK_NOTIFY",
      apolloClient: "MOCK_CLIENT",
    });
  });

  it("renders children", () => {
    render(
      <AuthProvider>
        <span data-test-id="child">Hello</span>
      </AuthProvider>,
    );
    expect(screen.getByTestId("child")).toHaveTextContent("Hello");
  });
});