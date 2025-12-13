import {
  AccountErrorCode,
  AccountErrorFragment,
  OrderErrorCode,
  OrderErrorFragment,
} from "@dashboard/graphql";
import getAccountErrorMessage from "@dashboard/utils/errors/account";
import getOrderErrorMessage from "@dashboard/utils/errors/order";
import { IntlShape } from "react-intl";

import { getErrorMessage } from "./getErrorMessage";

// Mock dependencies
jest.mock("@dashboard/utils/errors/account");
jest.mock("@dashboard/utils/errors/order");

const mockGetAccountErrorMessage = getAccountErrorMessage as jest.MockedFunction<
  typeof getAccountErrorMessage
>;
const mockGetOrderErrorMessage = getOrderErrorMessage as jest.MockedFunction<
  typeof getOrderErrorMessage
>;

describe("getErrorMessage", () => {
  let mockIntl: IntlShape;

  beforeEach(() => {
    jest.clearAllMocks();

    mockIntl = {
      formatMessage: jest.fn(),
    } as any;
  });

  describe("with error message property", () => {
    it("should return error message when err has message property", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.INVALID,
        field: "email",
        addressType: null,
        message: "Custom error message",
      };

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Custom error message");
      expect(mockGetAccountErrorMessage).not.toHaveBeenCalled();
      expect(mockGetOrderErrorMessage).not.toHaveBeenCalled();
    });

    it("should return message even for AccountError type when message exists", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.UNIQUE,
        field: "username",
        addressType: null,
        message: "Username already exists",
      };

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Username already exists");
      expect(mockGetAccountErrorMessage).not.toHaveBeenCalled();
    });

    it("should return message even for OrderError type when message exists", () => {
      // Arrange
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.NOT_FOUND,
        field: "orderId",
        addressType: null,
        orderLines: null,
        message: "Order not found",
      };

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Order not found");
      expect(mockGetOrderErrorMessage).not.toHaveBeenCalled();
    });

    it("should handle empty string message as falsy", () => {
        // Arrange
        const error: AccountErrorFragment = {
            __typename: "AccountError",
            code: AccountErrorCode.INVALID,
            field: "email",
            addressType: null,
            message: "",
        };

        mockGetAccountErrorMessage.mockReturnValue("Fallback error message");

        // Act
        const result = getErrorMessage(error, mockIntl);

        // Assert
        expect(result).toBe("Fallback error message");
        expect(mockGetAccountErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });
  });

  describe("with AccountError type", () => {
    it("should call getAccountErrorMessage when err is AccountError without message", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.INVALID,
        field: "email",
        addressType: null,
        message: null,
      };

      mockGetAccountErrorMessage.mockReturnValue("Account error");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Account error");
      expect(mockGetAccountErrorMessage).toHaveBeenCalledTimes(1);
      expect(mockGetAccountErrorMessage).toHaveBeenCalledWith(error, mockIntl);
      expect(mockGetOrderErrorMessage).not.toHaveBeenCalled();
    });

    it("should handle AccountError with undefined message", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.REQUIRED,
        field: "password",
        addressType: null,
        message: null,
      };

      mockGetAccountErrorMessage.mockReturnValue("Password is required");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Password is required");
      expect(mockGetAccountErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle AccountError with different codes", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.UNIQUE,
        field: "email",
        addressType: null,
        message: null,
      };

      mockGetAccountErrorMessage.mockReturnValue("Email must be unique");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Email must be unique");
      expect(mockGetAccountErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle AccountError returning undefined", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.INVALID,
        field: "email",
        addressType: null,
        message: null,
      };

      mockGetAccountErrorMessage.mockReturnValue(undefined);

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBeUndefined();
      expect(mockGetAccountErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle AccountError with invalid credentials code", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.INVALID_CREDENTIALS,
        field: null,
        addressType: null,
        message: null,
      };

      mockGetAccountErrorMessage.mockReturnValue("Invalid credentials");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Invalid credentials");
      expect(mockGetAccountErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle AccountError with password too short code", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.PASSWORD_TOO_SHORT,
        field: "password",
        addressType: null,
        message: null,
      };

      mockGetAccountErrorMessage.mockReturnValue("Password is too short");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Password is too short");
      expect(mockGetAccountErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle AccountError with JWT errors", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.JWT_SIGNATURE_EXPIRED,
        field: null,
        addressType: null,
        message: null,
      };

      mockGetAccountErrorMessage.mockReturnValue("Token expired");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Token expired");
      expect(mockGetAccountErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });
  });

  describe("with OrderError type", () => {
    it("should call getOrderErrorMessage when err is OrderError without message", () => {
      // Arrange
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.NOT_FOUND,
        field: "orderId",
        addressType: null,
        orderLines: null,
        message: null,
      };

      mockGetOrderErrorMessage.mockReturnValue("Order error");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Order error");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledTimes(1);
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
      expect(mockGetAccountErrorMessage).not.toHaveBeenCalled();
    });

    it("should handle OrderError with undefined message", () => {
      // Arrange
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.INVALID_QUANTITY,
        field: "quantity",
        addressType: null,
        orderLines: null,
        message: null,
      };

      mockGetOrderErrorMessage.mockReturnValue("Invalid quantity");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Invalid quantity");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle OrderError with different codes", () => {
      // Arrange
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.INSUFFICIENT_STOCK,
        field: "items",
        addressType: null,
        orderLines: null,
        message: null,
      };

      mockGetOrderErrorMessage.mockReturnValue("Insufficient stock");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Insufficient stock");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle OrderError returning undefined", () => {
      // Arrange
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.INVALID,
        field: "order",
        addressType: null,
        orderLines: null,
        message: null,
      };

      mockGetOrderErrorMessage.mockReturnValue(undefined);

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBeUndefined();
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle OrderError with order lines", () => {
      // Arrange
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.FULFILL_ORDER_LINE,
        field: "lines",
        addressType: null,
        orderLines: ["line-1", "line-2"],
        message: null,
      };

      mockGetOrderErrorMessage.mockReturnValue("Cannot fulfill order lines");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Cannot fulfill order lines");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle OrderError with payment error code", () => {
      // Arrange
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.PAYMENT_ERROR,
        field: "payment",
        addressType: null,
        orderLines: null,
        message: null,
      };

      mockGetOrderErrorMessage.mockReturnValue("Payment error occurred");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Payment error occurred");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle OrderError with shipping method required", () => {
      // Arrange
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.SHIPPING_METHOD_REQUIRED,
        field: "shippingMethod",
        addressType: null,
        orderLines: null,
        message: null,
      };

      mockGetOrderErrorMessage.mockReturnValue("Shipping method is required");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Shipping method is required");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });
  });

  describe("with undefined error", () => {
    it("should call getOrderErrorMessage when err is undefined", () => {
      // Arrange
      mockGetOrderErrorMessage.mockReturnValue(undefined);

      // Act
      const result = getErrorMessage(undefined, mockIntl);

      // Assert
      expect(result).toBeUndefined();
      expect(mockGetOrderErrorMessage).toHaveBeenCalledTimes(1);
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(undefined, mockIntl);
      expect(mockGetAccountErrorMessage).not.toHaveBeenCalled();
    });

    it("should handle undefined error returning a default message", () => {
      // Arrange
      mockGetOrderErrorMessage.mockReturnValue("Unknown error");

      // Act
      const result = getErrorMessage(undefined, mockIntl);

      // Assert
      expect(result).toBe("Unknown error");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(undefined, mockIntl);
    });
  });

  describe("with unknown error types", () => {
    it("should default to getOrderErrorMessage for unknown __typename", () => {
      // Arrange
      const error: any = {
        __typename: "UnknownError",
        code: "UNKNOWN",
        field: "unknown",
        message: null,
      };

      mockGetOrderErrorMessage.mockReturnValue("Unknown error type");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Unknown error type");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
      expect(mockGetAccountErrorMessage).not.toHaveBeenCalled();
    });

    it("should handle error without __typename", () => {
      // Arrange
      const error: any = {
        code: "SOME_CODE",
        field: "someField",
        message: null,
      };

      mockGetOrderErrorMessage.mockReturnValue("Error without typename");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Error without typename");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });
  });

  describe("priority and edge cases", () => {
    it("should prioritize message over __typename", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.INVALID,
        field: "email",
        addressType: null,
        message: "Priority message",
      };

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Priority message");
      expect(mockGetAccountErrorMessage).not.toHaveBeenCalled();
      expect(mockGetOrderErrorMessage).not.toHaveBeenCalled();
    });

    it("should handle null error", () => {
      // Arrange
      mockGetOrderErrorMessage.mockReturnValue(undefined);

      // Act
      const result = getErrorMessage(null as any, mockIntl);

      // Assert
      expect(result).toBeUndefined();
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(null, mockIntl);
    });

    it("should work with different intl instances", () => {
      // Arrange
      const customIntl: IntlShape = {
        formatMessage: jest.fn(),
        locale: "es",
      } as any;

      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.INVALID,
        field: "email",
        addressType: null,
        message: null,
      };

      mockGetAccountErrorMessage.mockReturnValue("Error en español");

      // Act
      const result = getErrorMessage(error, customIntl);

      // Assert
      expect(result).toBe("Error en español");
      expect(mockGetAccountErrorMessage).toHaveBeenCalledWith(error, customIntl);
    });

    it("should handle very long error messages", () => {
      // Arrange
      const longMessage = "A".repeat(1000);
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.INVALID,
        field: "description",
        addressType: null,
        orderLines: null,
        message: longMessage,
      };

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe(longMessage);
      expect(result?.length).toBe(1000);
    });

    it("should handle special characters in message", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.INVALID,
        field: "email",
        addressType: null,
        message: "Error: <script>alert('xss')</script>",
      };

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Error: <script>alert('xss')</script>");
    });

    it("should handle unicode characters in message", () => {
      // Arrange
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.INVALID,
        field: "name",
        addressType: null,
        orderLines: null,
        message: "エラーメッセージ 错误信息 🚨",
      };

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("エラーメッセージ 错误信息 🚨");
    });

    it("should handle message with null field", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.INVALID,
        field: null,
        addressType: null,
        message: "Field is null but message exists",
      };

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Field is null but message exists");
    });

    it("should handle AccountError with message taking precedence", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.INVALID,
        field: "email",
        addressType: null,
        message: "Explicit message",
      };

      mockGetAccountErrorMessage.mockReturnValue("Should not be called");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Explicit message");
      expect(mockGetAccountErrorMessage).not.toHaveBeenCalled();
    });
  });

  describe("integration scenarios", () => {
    it("should handle typical account validation flow", () => {
      // Arrange
      const errors: AccountErrorFragment[] = [
        {
          __typename: "AccountError",
          code: AccountErrorCode.REQUIRED,
          field: "email",
          addressType: null,
          message: "Email is required",
        },
        {
          __typename: "AccountError",
          code: AccountErrorCode.INVALID_PASSWORD,
          field: "password",
          addressType: null,
          message: null,
        },
      ];

      mockGetAccountErrorMessage.mockReturnValue("Password format is invalid");

      // Act
      const results = errors.map(err => getErrorMessage(err, mockIntl));

      // Assert
      expect(results[0]).toBe("Email is required");
      expect(results[1]).toBe("Password format is invalid");
      expect(mockGetAccountErrorMessage).toHaveBeenCalledTimes(1);
    });

    it("should handle typical order validation flow", () => {
      // Arrange
      const errors: OrderErrorFragment[] = [
        {
          __typename: "OrderError",
          code: OrderErrorCode.INVALID_QUANTITY,
          field: "quantity",
          addressType: null,
          orderLines: null,
          message: null,
        },
        {
          __typename: "OrderError",
          code: OrderErrorCode.INSUFFICIENT_STOCK,
          field: "items",
          addressType: null,
          orderLines: ["line-1"],
          message: "Product is out of stock",
        },
      ];

      mockGetOrderErrorMessage.mockReturnValue("Quantity must be positive");

      // Act
      const results = errors.map(err => getErrorMessage(err, mockIntl));

      // Assert
      expect(results[0]).toBe("Quantity must be positive");
      expect(results[1]).toBe("Product is out of stock");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledTimes(1);
    });

    it("should handle mixed error types in sequence", () => {
      // Arrange
      const accountError: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.INVALID,
        field: "email",
        addressType: null,
        message: null,
      };

      const orderError: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.NOT_FOUND,
        field: "order",
        addressType: null,
        orderLines: null,
        message: null,
      };

      mockGetAccountErrorMessage.mockReturnValue("Invalid email");
      mockGetOrderErrorMessage.mockReturnValue("Order not found");

      // Act
      const result1 = getErrorMessage(accountError, mockIntl);
      const result2 = getErrorMessage(orderError, mockIntl);

      // Assert
      expect(result1).toBe("Invalid email");
      expect(result2).toBe("Order not found");
      expect(mockGetAccountErrorMessage).toHaveBeenCalledTimes(1);
      expect(mockGetOrderErrorMessage).toHaveBeenCalledTimes(1);
    });

    it("should handle account not confirmed error", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.ACCOUNT_NOT_CONFIRMED,
        field: null,
        addressType: null,
        message: null,
      };

      mockGetAccountErrorMessage.mockReturnValue("Account not confirmed");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Account not confirmed");
      expect(mockGetAccountErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle duplicate input item error", () => {
      // Arrange
      const error: AccountErrorFragment = {
        __typename: "AccountError",
        code: AccountErrorCode.DUPLICATED_INPUT_ITEM,
        field: "items",
        addressType: null,
        message: null,
      };

      mockGetAccountErrorMessage.mockReturnValue("Duplicated item");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Duplicated item");
      expect(mockGetAccountErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle cannot cancel order error", () => {
      // Arrange
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.CANNOT_CANCEL_ORDER,
        field: "order",
        addressType: null,
        orderLines: null,
        message: null,
      };

      mockGetOrderErrorMessage.mockReturnValue("Cannot cancel order");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Cannot cancel order");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });

    it("should handle zero quantity error", () => {
      // Arrange
      const error: OrderErrorFragment = {
        __typename: "OrderError",
        code: OrderErrorCode.ZERO_QUANTITY,
        field: "quantity",
        addressType: null,
        orderLines: ["line-1"],
        message: null,
      };

      mockGetOrderErrorMessage.mockReturnValue("Quantity cannot be zero");

      // Act
      const result = getErrorMessage(error, mockIntl);

      // Assert
      expect(result).toBe("Quantity cannot be zero");
      expect(mockGetOrderErrorMessage).toHaveBeenCalledWith(error, mockIntl);
    });
  });
});