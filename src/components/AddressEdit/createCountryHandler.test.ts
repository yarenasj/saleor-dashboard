import { createCountryHandler } from "./createCountryHandler";

describe("createCountryHandler", () => {
  it("should call currentHandler with event", () => {
    const mockCurrentHandler = jest.fn();
    const mockSet = jest.fn();
    const mockEvent = {
      target: { name: "country", value: "US" },
    } as any;

    const handler = createCountryHandler(mockCurrentHandler, mockSet);

    handler(mockEvent);

    expect(mockCurrentHandler).toHaveBeenCalledWith(mockEvent);
  });

  it("should reset countryArea to empty string", () => {
    const mockCurrentHandler = jest.fn();
    const mockSet = jest.fn();
    const mockEvent = {
      target: { name: "country", value: "US" },
    } as any;

    const handler = createCountryHandler(mockCurrentHandler, mockSet);

    handler(mockEvent);

    expect(mockSet).toHaveBeenCalledWith({ countryArea: "" });
  });

  it("should call both handlers in correct order", () => {
    const callOrder: string[] = [];
    const mockCurrentHandler = jest.fn(() => callOrder.push("currentHandler"));
    const mockSet = jest.fn(() => callOrder.push("set"));
    const mockEvent = {
      target: { name: "country", value: "CA" },
    } as any;

    const handler = createCountryHandler(mockCurrentHandler, mockSet);

    handler(mockEvent);

    expect(callOrder).toEqual(["currentHandler", "set"]);
  });

  it("should work with different country values", () => {
    const mockCurrentHandler = jest.fn();
    const mockSet = jest.fn();
    const countries = ["US", "CA", "GB", "FR", "DE"];

    const handler = createCountryHandler(mockCurrentHandler, mockSet);

    countries.forEach(country => {
      const mockEvent = {
        target: { name: "country", value: country },
      } as any;

      handler(mockEvent);
    });

    expect(mockCurrentHandler).toHaveBeenCalledTimes(countries.length);
    expect(mockSet).toHaveBeenCalledTimes(countries.length);
    expect(mockSet).toHaveBeenCalledWith({ countryArea: "" });
  });

  it("should handle empty country value", () => {
    const mockCurrentHandler = jest.fn();
    const mockSet = jest.fn();
    const mockEvent = {
      target: { name: "country", value: "" },
    } as any;

    const handler = createCountryHandler(mockCurrentHandler, mockSet);

    handler(mockEvent);

    expect(mockCurrentHandler).toHaveBeenCalledWith(mockEvent);
    expect(mockSet).toHaveBeenCalledWith({ countryArea: "" });
  });
});
