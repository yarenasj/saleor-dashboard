import { ChangeEvent } from "react";

import { createCountryHandler } from "./createCountryHandler";

describe("createCountryHandler", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should call currentHandler with event", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn();
    const event = {
      target: { name: "country", value: "US" },
    } as ChangeEvent<any>;

    const handler = createCountryHandler(currentHandler, set);

    // Act
    handler(event);

    // Assert
    expect(currentHandler).toHaveBeenCalledTimes(1);
    expect(currentHandler).toHaveBeenCalledWith(event);
  });

  it("should call set with empty countryArea", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn();
    const event = {
      target: { name: "country", value: "US" },
    } as ChangeEvent<any>;

    const handler = createCountryHandler(currentHandler, set);

    // Act
    handler(event);

    // Assert
    expect(set).toHaveBeenCalledTimes(1);
    expect(set).toHaveBeenCalledWith({ countryArea: "" });
  });

  it("should call both currentHandler and set in correct order", () => {
    // Arrange
    const callOrder: string[] = [];
    const currentHandler = jest.fn(() => callOrder.push("currentHandler"));
    const set = jest.fn(() => callOrder.push("set"));
    const event = {
      target: { name: "country", value: "GB" },
    } as ChangeEvent<any>;

    const handler = createCountryHandler(currentHandler, set);

    // Act
    handler(event);

    // Assert
    expect(callOrder).toEqual(["currentHandler", "set"]);
  });

  it("should handle event with different country values", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn();
    const event = {
      target: { name: "country", value: "CA" },
    } as ChangeEvent<any>;

    const handler = createCountryHandler(currentHandler, set);

    // Act
    handler(event);

    // Assert
    expect(currentHandler).toHaveBeenCalledWith(event);
    expect(set).toHaveBeenCalledWith({ countryArea: "" });
  });

  it("should handle event with empty country value", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn();
    const event = {
      target: { name: "country", value: "" },
    } as ChangeEvent<any>;

    const handler = createCountryHandler(currentHandler, set);

    // Act
    handler(event);

    // Assert
    expect(currentHandler).toHaveBeenCalledWith(event);
    expect(set).toHaveBeenCalledWith({ countryArea: "" });
  });

  it("should handle multiple invocations", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn();
    const handler = createCountryHandler(currentHandler, set);

    const event1 = {
      target: { name: "country", value: "US" },
    } as ChangeEvent<any>;

    const event2 = {
      target: { name: "country", value: "GB" },
    } as ChangeEvent<any>;

    // Act
    handler(event1);
    handler(event2);

    // Assert
    expect(currentHandler).toHaveBeenCalledTimes(2);
    expect(currentHandler).toHaveBeenNthCalledWith(1, event1);
    expect(currentHandler).toHaveBeenNthCalledWith(2, event2);
    expect(set).toHaveBeenCalledTimes(2);
    expect(set).toHaveBeenNthCalledWith(1, { countryArea: "" });
    expect(set).toHaveBeenNthCalledWith(2, { countryArea: "" });
  });

  it("should work with different event types", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn();
    const event = {
      target: { name: "country", value: "DE" },
      currentTarget: { name: "country", value: "DE" },
    } as ChangeEvent<any>;

    const handler = createCountryHandler(currentHandler, set);

    // Act
    handler(event);

    // Assert
    expect(currentHandler).toHaveBeenCalledWith(event);
    expect(set).toHaveBeenCalledWith({ countryArea: "" });
  });

  it("should handle event with additional properties", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn();
    const event = {
      target: {
        name: "country",
        value: "FR",
        id: "country-select",
        dataset: { testid: "country-field" },
      },
      type: "change",
      bubbles: true,
    } as any;

    const handler = createCountryHandler(currentHandler, set);

    // Act
    handler(event);

    // Assert
    expect(currentHandler).toHaveBeenCalledWith(event);
    expect(set).toHaveBeenCalledWith({ countryArea: "" });
  });

  it("should always reset countryArea regardless of input", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn();
    const handler = createCountryHandler(currentHandler, set);

    const events = [
      { target: { name: "country", value: "US" } },
      { target: { name: "country", value: "GB" } },
      { target: { name: "country", value: "JP" } },
      { target: { name: "country", value: "AU" } },
    ];

    // Act
    events.forEach(event => handler(event as ChangeEvent<any>));

    // Assert
    expect(set).toHaveBeenCalledTimes(4);
    set.mock.calls.forEach(call => {
      expect(call[0]).toEqual({ countryArea: "" });
    });
  });

  it("should create independent handlers", () => {
    // Arrange
    const currentHandler1 = jest.fn();
    const set1 = jest.fn();
    const currentHandler2 = jest.fn();
    const set2 = jest.fn();

    const handler1 = createCountryHandler(currentHandler1, set1);
    const handler2 = createCountryHandler(currentHandler2, set2);

    const event = {
      target: { name: "country", value: "US" },
    } as ChangeEvent<any>;

    // Act
    handler1(event);

    // Assert
    expect(currentHandler1).toHaveBeenCalledTimes(1);
    expect(set1).toHaveBeenCalledTimes(1);
    expect(currentHandler2).not.toHaveBeenCalled();
    expect(set2).not.toHaveBeenCalled();
  });

  it("should handle null-like country values", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn();
    const event = {
      target: { name: "country", value: null },
    } as any;

    const handler = createCountryHandler(currentHandler, set);

    // Act
    handler(event);

    // Assert
    expect(currentHandler).toHaveBeenCalledWith(event);
    expect(set).toHaveBeenCalledWith({ countryArea: "" });
  });

  it("should handle undefined country values", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn();
    const event = {
      target: { name: "country", value: undefined },
    } as any;

    const handler = createCountryHandler(currentHandler, set);

    // Act
    handler(event);

    // Assert
    expect(currentHandler).toHaveBeenCalledWith(event);
    expect(set).toHaveBeenCalledWith({ countryArea: "" });
  });

  it("should work when currentHandler throws error", () => {
    // Arrange
    const currentHandler = jest.fn(() => {
      throw new Error("Handler error");
    });
    const set = jest.fn();
    const event = {
      target: { name: "country", value: "US" },
    } as ChangeEvent<any>;

    const handler = createCountryHandler(currentHandler, set);

    // Act & Assert
    expect(() => handler(event)).toThrow("Handler error");
    expect(currentHandler).toHaveBeenCalledWith(event);
    expect(set).not.toHaveBeenCalled();
  });

  it("should work when set throws error", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn(() => {
      throw new Error("Set error");
    });
    const event = {
      target: { name: "country", value: "US" },
    } as ChangeEvent<any>;

    const handler = createCountryHandler(currentHandler, set);

    // Act & Assert
    expect(() => handler(event)).toThrow("Set error");
    expect(currentHandler).toHaveBeenCalledWith(event);
    expect(set).toHaveBeenCalledWith({ countryArea: "" });
  });

  it("should preserve event object properties", () => {
    // Arrange
    let receivedEvent: ChangeEvent<any> | null = null;
    const currentHandler = jest.fn((event: ChangeEvent<any>) => {
      receivedEvent = event;
    });
    const set = jest.fn();

    const originalEvent = {
      target: { name: "country", value: "MX" },
      preventDefault: jest.fn(),
      stopPropagation: jest.fn(),
    } as any;

    const handler = createCountryHandler(currentHandler, set);

    // Act
    handler(originalEvent);

    // Assert
    expect(receivedEvent).toBe(originalEvent);
    expect(receivedEvent?.target.value).toBe("MX");
  });

  it("should handle synthetic events", () => {
    // Arrange
    const currentHandler = jest.fn();
    const set = jest.fn();
    const syntheticEvent = {
      target: { name: "country", value: "BR" },
      nativeEvent: new Event("change"),
      currentTarget: { name: "country", value: "BR" },
      isDefaultPrevented: () => false,
      isPropagationStopped: () => false,
    } as any;

    const handler = createCountryHandler(currentHandler, set);

    // Act
    handler(syntheticEvent);

    // Assert
    expect(currentHandler).toHaveBeenCalledWith(syntheticEvent);
    expect(set).toHaveBeenCalledWith({ countryArea: "" });
  });
});