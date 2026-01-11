import { AttributeInputTypeEnum } from "@dashboard/graphql";

import { InitialProductStateResponse } from "./InitialProductStateResponse";

const makeOption = (slug: string) => ({
  label: slug.toUpperCase(),
  value: slug,
  slug,
});

describe("InitialProductStateResponse", () => {
  it("empty() returns instance with all collections empty", () => {
    const empty = InitialProductStateResponse.empty();

    expect(empty.category).toEqual([]);
    expect(empty.attribute).toEqual({});
    expect(empty.channel).toEqual([]);
    expect(empty.collection).toEqual([]);
    expect(empty.productType).toEqual([]);
    expect(empty.isAvailable).toEqual([]);
    expect(empty.isPublished).toEqual([]);
    expect(empty.isVisibleInListing).toEqual([]);
    expect(empty.hasCategory).toEqual([]);
    expect(empty.giftCard).toEqual([]);
  });

  it("attributeByName returns attribute DTO by name", () => {
    const state = new InitialProductStateResponse([], {
      color: {
        choices: [],
        inputType: "DROPDOWN" as any,
        label: "Color",
        slug: "color",
        value: "attr-color",
      },
    } as any);

    expect(state.attributeByName("color")).toEqual({
      choices: [],
      inputType: "DROPDOWN",
      label: "Color",
      slug: "color",
      value: "attr-color",
    });
  });

  it("for attribute tokens with dynamic values and reference input type, filters choices by slug", () => {
    const state = new InitialProductStateResponse([], {
      refAttr: {
        inputType: "REFERENCE" as any,
        choices: [
          { label: "P1", value: "p1", slug: "p1" },
          { label: "P2", value: "p2", slug: "p2" },
        ],
        label: "Ref",
        slug: "refAttr",
        value: "refAttrId",
      },
    } as any);

    const token = {
      name: "refAttr",
      value: ["p2"],
      isAttribute: () => true,
      hasDynamicValues: () => true,
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toHaveLength(1);
    expect(result[0].slug).toBe("p2");
  });

  it("for non-reference attribute tokens with dynamic values, filters choices by value", () => {
    const state = new InitialProductStateResponse([], {
      size: {
        inputType: "DROPDOWN" as any,
        choices: [
          { label: "S", value: "S", slug: "s" },
          { label: "M", value: "M", slug: "m" },
        ],
        label: "Size",
        slug: "size",
        value: "sizeId",
      },
    } as any);

    const token = {
      name: "size",
      value: ["M"],
      isAttribute: () => true,
      hasDynamicValues: () => true,
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toHaveLength(1);
    expect(result[0].value).toBe("M");
  });

  it("for boolean attribute tokens, returns boolean option via createBooleanOption", () => {
    const state = new InitialProductStateResponse([], {
      isPublished: {
        inputType: "BOOLEAN" as any,
        choices: [],
        label: "Published",
        slug: "isPublished",
        value: "attr-bool",
      },
    } as any);

    const token = {
      name: "isPublished",
      value: "true",
      isAttribute: () => true,
      hasDynamicValues: () => false,
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any;

    expect(result).toEqual(
      expect.objectContaining({
        label: expect.any(String),
        slug: expect.any(String),
        value: expect.any(String),
      }),
    );
  });

  it("returns raw token value for date and numeric fields", () => {
    const state = InitialProductStateResponse.empty();

    const dateToken = {
      name: "created",
      value: ["2024-01-01", "2024-01-31"],
      isAttribute: () => false,
      hasDynamicValues: () => false,
      isLoadable: () => true,
    } as any;

    const numericToken = {
      name: "numberOfOrders",
      value: ["1", "10"],
      isAttribute: () => false,
      hasDynamicValues: () => false,
      isLoadable: () => true,
    } as any;

    expect(state.filterByUrlToken(dateToken)).toBe(dateToken.value);
    expect(state.filterByUrlToken(numericToken)).toBe(numericToken.value);
  });

  it("returns token value as array when token is not loadable", () => {
    const state = new InitialProductStateResponse([makeOption("cat-a")]);

    const token = {
      name: "category",
      value: "raw-value",
      isAttribute: () => false,
      hasDynamicValues: () => false,
      isLoadable: () => false,
    } as any;

    const result = state.filterByUrlToken(token);

    expect(result).toEqual(["raw-value"]);
  });

  it("filters non-attribute entries by slug when token is loadable", () => {
    const categories = [makeOption("cat-a"), makeOption("cat-b")];
    const state = new InitialProductStateResponse(categories);

    const token = {
      name: "category",
      value: ["cat-b"],
      isAttribute: () => false,
      hasDynamicValues: () => false,
      isLoadable: () => true,
    } as any;

    const result = state.filterByUrlToken(token) as any[];

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(makeOption("cat-b"));
  });
});
