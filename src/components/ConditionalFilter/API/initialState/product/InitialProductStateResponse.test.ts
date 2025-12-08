import { TokenType,UrlToken } from "@dashboard/components/ConditionalFilter/ValueProvider/UrlToken";

import { InitialProductStateResponse } from "./InitialProductStateResponse";

jest.mock("../../../constants", () => ({
  createBooleanOption: (val: boolean, t: "BOOLEAN") => [{ bool: val, type: t }]
}));

describe("InitialProductStateResponse", () => {
  it("empty() retorna arrays/campos vacíos", () => {
    const state = InitialProductStateResponse.empty();

    expect(state.category).toEqual([]);
    expect(state.channel).toEqual([]);
    expect(state.collection).toEqual([]);
    expect(state.productType).toEqual([]);
    expect(state.isAvailable).toEqual([]);
    expect(state.isPublished).toEqual([]);
    expect(state.isVisibleInListing).toEqual([]);
    expect(state.hasCategory).toEqual([]);
    expect(state.giftCard).toEqual([]);
    expect(state.attribute).toEqual({});
  });

  it("attributeByName() retorna atributo esperado", () => {
    const attr = {
      someAttr: {
        choices: [],
        inputType: "DROPDOWN",
        label: "Label",
        slug: "someAttr",
        value: "",
      }
    } as any;
    const state = new InitialProductStateResponse([], attr);

    expect(state.attributeByName("someAttr")).toBe(attr.someAttr);
  });

  it("filterByUrlToken para atributo de referencia filtra por slug", () => {
    const state = new InitialProductStateResponse(
      [],
      {
        refAttr: {
          choices: [
            { label: "A", value: "a", slug: "s1" },
            { label: "B", value: "b", slug: "s2" },
            { label: "C", value: "c", slug: "s3" }
          ],
          inputType: "REFERENCE",
          label: "Label",
          slug: "refAttr",
          value: "",
        }
      }
    );
    const token = new UrlToken("refAttr", ["s2", "s3"], TokenType.ATTRIBUTE_REFERENCE, "dummy");

    token.isAttribute = () => true;
    token.hasDynamicValues = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { label: "B", value: "b", slug: "s2" },
      { label: "C", value: "c", slug: "s3" }
    ]);
  });

  it("filterByUrlToken para atributo NO referencia filtra por value", () => {
    const state = new InitialProductStateResponse(
      [],
      {
        simpleAttr: {
          choices: [
            { label: "A", value: "a", slug: "s1" },
            { label: "B", value: "b", slug: "s2" }
          ],
          inputType: "DROPDOWN",
          label: "Label",
          slug: "simpleAttr",
          value: "",
        }
      }
    );
    const token = new UrlToken("simpleAttr", ["b"], TokenType.ATTRIBUTE_MULTISELECT, "dummy");

    token.isAttribute = () => true;
    token.hasDynamicValues = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { label: "B", value: "b", slug: "s2" }
    ]);
  });

  it("filterByUrlToken para campos fecha/numérico retorna el value directo", () => {
    const state = InitialProductStateResponse.empty();

    ["created", "updatedAt", "startDate", "endDate", "numberOfOrders", "timesUsed"].forEach(field => {
      const token = new UrlToken(field, ["algo"], TokenType.STATIC, "dummy");

      expect(state.filterByUrlToken(token)).toEqual(["algo"]);
    });
  });

  it("filterByUrlToken para atributo BOOLEAN usa createBooleanOption", () => {
    const state = new InitialProductStateResponse(
      [],
      {
        boolAttr: {
          choices: [],
          inputType: "BOOLEAN",
          label: "Label",
          slug: "boolAttr",
          value: "",
        }
      }
    );
    const token = new UrlToken("boolAttr", "true", TokenType.ATTRIBUTE_BOOLEAN, "dummy");

    token.isAttribute = () => true;
    token.hasDynamicValues = () => false;
    expect(state.filterByUrlToken(token)).toEqual([{ bool: true, type: "BOOLEAN" }]);
  });

  it("filterByUrlToken para atributo NO-boolean, NO dinamic retorna raw value", () => {
    const state = new InitialProductStateResponse(
      [],
      {
        simpleAttr: {
          choices: [],
          inputType: "DROPDOWN",
          label: "Label",
          slug: "simpleAttr",
          value: "",
        }
      }
    );
    const token = new UrlToken("simpleAttr", "foo", TokenType.ATTRIBUTE_MULTISELECT, "dummy");

    token.isAttribute = () => true;
    token.hasDynamicValues = () => false;
    expect(state.filterByUrlToken(token)).toEqual("foo");
  });

  it("filterByUrlToken para token NO loadable retorna array de arrays", () => {
    const state = InitialProductStateResponse.empty();
    const token = new UrlToken(
        "category",
        ["BAR"],
        TokenType.ATTRIBUTE_MULTISELECT,
        "dummy"
    );

    // Forzamos isAttribute a false para este test:
    token.isLoadable = () => false;
    token.isAttribute = () => false;

    expect(state.filterByUrlToken(token)).toEqual([["BAR"]]);
  });

  it("filterByUrlToken filtra normal fields por slug", () => {
    const state = new InitialProductStateResponse(
        [
        { slug: "CA", label: "Cat", value: "CA" },
        { slug: "CB", label: "Dog", value: "CB" },
        ],
        {},
        [{ slug: "X", label: "CH", value: "X" }]
    );
    const token = new UrlToken("category", ["CA"], TokenType.ATTRIBUTE_MULTISELECT, "dummy");
    
    token.isLoadable = () => true;
    token.isAttribute = () => false; // <-- Evita entrar al branch de atributos

    expect(state.filterByUrlToken(token)).toEqual([
        { slug: "CA", label: "Cat", value: "CA" }
    ]);
  });

  it("devuelve [] si field no existe", () => {
    const state = InitialProductStateResponse.empty();
    const token = new UrlToken(
      "wrongField",
      ["none"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    token.isAttribute = () => false;
    expect(state.filterByUrlToken(token)).toEqual([]);
  });

  it("no falla si slugs son null/undefined", () => {
    const state = new InitialProductStateResponse(
      [{ slug: null, label: "X", value: "X" }, { slug: undefined as any, label: "Y", value: "Y" }, { slug: "val", label: "val", value: "val" }]
    );
    const token = new UrlToken("category", ["val"], TokenType.ATTRIBUTE_MULTISELECT, "dummy");
    
    token.isLoadable = () => true;
    token.isAttribute = () => false;
    expect(state.filterByUrlToken(token)).toEqual([{ slug: "val", label: "val", value: "val" }]);
  });
});