/* eslint-disable @typescript-eslint/no-require-imports */
import { getErrorMessage } from "./getErrorMessage";

// Mocks
jest.mock("@dashboard/utils/errors/account", () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock("@dashboard/utils/errors/order", () => ({
  __esModule: true,
  default: jest.fn(),
}));

const getAccountErrorMessage = require("@dashboard/utils/errors/account").default;
const getOrderErrorMessage = require("@dashboard/utils/errors/order").default;

const intlMock = {} as any;

describe("getErrorMessage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("devuelve el mensaje si err.message existe", () => {
    const err = {
      __typename: "OrderError" as const,
      code: "INVALID" as any,
      field: null,
      addressType: null,
      orderLines: null,
      message: "Message from API",
    };
    const result = getErrorMessage(err, intlMock);

    expect(result).toBe("Message from API");
    expect(getAccountErrorMessage).not.toHaveBeenCalled();
    expect(getOrderErrorMessage).not.toHaveBeenCalled();
  });

  it('devuelve el mensaje de getAccountErrorMessage si __typename es "AccountError" y no hay .message', () => {
    getAccountErrorMessage.mockReturnValue("Account error");

    const err = {
      __typename: "AccountError" as const,
      code: "INVALID" as any,
      field: null,
      addressType: null,
      orderLines: null,
      message: null, // ← aquí el fix
    };
    const result = getErrorMessage(err, intlMock);

    expect(getAccountErrorMessage).toHaveBeenCalledWith(err, intlMock);
    expect(result).toBe("Account error");
    expect(getOrderErrorMessage).not.toHaveBeenCalled();
  });

  it("devuelve el mensaje de getOrderErrorMessage para otros errores", () => {
    getOrderErrorMessage.mockReturnValue("Order error");

    const err = {
      __typename: "OrderError" as const,
      code: "INVALID" as any,
      field: null,
      addressType: null,
      orderLines: null,
      message: null,
    };
    const result = getErrorMessage(err, intlMock);

    expect(getOrderErrorMessage).toHaveBeenCalledWith(err, intlMock);
    expect(result).toBe("Order error");
    expect(getAccountErrorMessage).not.toHaveBeenCalled();
  });

  it("devuelve el mensaje de getOrderErrorMessage si err es undefined", () => {
    getOrderErrorMessage.mockReturnValue(undefined);

    const result = getErrorMessage(undefined, intlMock);
    
    expect(getOrderErrorMessage).toHaveBeenCalledWith(undefined, intlMock);
    expect(result).toBe(undefined);
    expect(getAccountErrorMessage).not.toHaveBeenCalled();
  });
});