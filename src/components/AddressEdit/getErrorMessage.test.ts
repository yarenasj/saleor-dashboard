import { getErrorMessage } from "@dashboard/components/AddressEdit/getErrorMessage";
import getAccountErrorMessage from "@dashboard/utils/errors/account";
import getOrderErrorMessage from "@dashboard/utils/errors/order";

jest.mock("@dashboard/utils/errors/account", () => ({
  __esModule: true,
  default: jest.fn(() => "account-error"),
}));

jest.mock("@dashboard/utils/errors/order", () => ({
  __esModule: true,
  default: jest.fn(() => "order-error"),
}));

describe("getErrorMessage", () => {
  const intl = {} as any;

  it("returns the error message when provided", () => {
    const err = { __typename: "AccountError", message: "Direct message" } as any;

    const result = getErrorMessage(err, intl);

    expect(result).toBe("Direct message");
    expect(getAccountErrorMessage).not.toHaveBeenCalled();
    expect(getOrderErrorMessage).not.toHaveBeenCalled();
  });

  it("delegates to account error helper for AccountError without message", () => {
    const err = { __typename: "AccountError", message: undefined } as any;

    const result = getErrorMessage(err, intl);

    expect(getAccountErrorMessage).toHaveBeenCalledWith(err, intl);
    expect(result).toBe("account-error");
  });

  it("delegates to order error helper for non-account errors", () => {
    const err = { __typename: "OrderError", message: undefined } as any;

    const result = getErrorMessage(err, intl);

    expect(getOrderErrorMessage).toHaveBeenCalledWith(err, intl);
    expect(result).toBe("order-error");
  });
});
