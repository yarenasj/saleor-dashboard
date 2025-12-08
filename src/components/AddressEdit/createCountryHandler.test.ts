import { ChangeEvent } from "react";

import { createCountryHandler } from "./createCountryHandler";

describe("createCountryHandler", () => {
  it("llama a currentHandler y luego set con countryArea en blanco", () => {
    const currentHandler = jest.fn();
    const set = jest.fn();
   const event = {
      target: { value: "AR" },
      currentTarget: { value: "AR" },
      nativeEvent: {},
      bubbles: false,
      cancelable: false,
      defaultPrevented: false,
      eventPhase: 0,
      isTrusted: true,
      preventDefault: jest.fn(),
      isDefaultPrevented: jest.fn(),
      stopPropagation: jest.fn(),
      isPropagationStopped: jest.fn(),
      persist: jest.fn(),
      timeStamp: Date.now(),
      type: "change"
    } as unknown as ChangeEvent<HTMLInputElement>;

    const handler = createCountryHandler(currentHandler, set);

    handler(event);

    expect(currentHandler).toHaveBeenCalledWith(event);
    expect(set).toHaveBeenCalledWith({ countryArea: "" });
  });
});