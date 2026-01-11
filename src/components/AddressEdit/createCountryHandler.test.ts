import { createCountryHandler } from "@dashboard/components/AddressEdit/createCountryHandler";

describe("createCountryHandler", () => {
  it("calls the underlying handler and resets countryArea", () => {
    const currentHandler = jest.fn();
    const set = jest.fn();
    const event = { target: { value: "US" } } as any;

    const handler = createCountryHandler(currentHandler, set);

    handler(event);

    expect(currentHandler).toHaveBeenCalledWith(event);
    expect(set).toHaveBeenCalledWith({ countryArea: "" });
  });
});
