import { AccountErrorFragment, OrderErrorFragment } from "@dashboard/graphql";
import getAccountErrorMessage from "@dashboard/utils/errors/account";
import getOrderErrorMessage from "@dashboard/utils/errors/order";
import { IntlShape } from "react-intl";

import { getErrorMessage } from "./getErrorMessage";

jest.mock("@dashboard/utils/errors/account");
jest.mock("@dashboard/utils/errors/order");

describe("getErrorMessage", () => {
  const mockIntl = {} as IntlShape;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return error message if it exists", () => {
    const error = {
      __typename: "AccountError" as const,
      message: "Custom error message",
    } as any;

    const result = getErrorMessage(error, mockIntl);

    expect(result).toBe("Custom error message");
    expect(getAccountErrorMessage).not.toHaveBeenCalled();
  });

  it("should call getAccountErrorMessage for AccountError without message", () => {
    const error = {
      __typename: "AccountError" as const,
    } as AccountErrorFragment;

    (getAccountErrorMessage as jest.Mock).mockReturnValue("Account error");

    const result = getErrorMessage(error, mockIntl);

    expect(getAccountErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    expect(result).toBe("Account error");
  });

  it("should call getOrderErrorMessage for OrderError", () => {
    const error = {
      __typename: "OrderError" as const,
    } as OrderErrorFragment;

    (getOrderErrorMessage as jest.Mock).mockReturnValue("Order error");

    const result = getErrorMessage(error, mockIntl);

    expect(getOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    expect(result).toBe("Order error");
  });

  it("should return undefined for undefined error", () => {
    (getAccountErrorMessage as jest.Mock).mockReturnValue(undefined);
    (getOrderErrorMessage as jest.Mock).mockReturnValue(undefined);

    const result = getErrorMessage(undefined, mockIntl);

    expect(result).toBeUndefined();
  });

  it("should prioritize message over typename", () => {
    const error = {
      __typename: "OrderError" as const,
      message: "Priority message",
    } as any;

    const result = getErrorMessage(error, mockIntl);

    expect(result).toBe("Priority message");
    expect(getOrderErrorMessage).not.toHaveBeenCalled();
  });

  it("should handle empty message string", () => {
    const error = {
      __typename: "AccountError" as const,
      message: "",
    } as any;

    (getAccountErrorMessage as jest.Mock).mockReturnValue(undefined);

    const result = getErrorMessage(error, mockIntl);

    expect(result).toBeUndefined();
  });
});
