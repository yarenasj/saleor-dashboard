import { TokenType, UrlToken } from "@dashboard/components/ConditionalFilter/ValueProvider/UrlToken";

import { InitialAttributesStateResponse } from "./InitialAttributesState";

describe("InitialAttributesStateResponse", () => {
  it("empty() devuelve todos los arrays vacíos", () => {
    const state = InitialAttributesStateResponse.empty();
    
    expect(state.channels).toEqual([]);
    expect(state.attributeTypes).toEqual([]);
    expect(state.filterableInStorefront).toEqual([]);
    expect(state.isVariantOnly).toEqual([]);
    expect(state.valueRequired).toEqual([]);
    expect(state.visibleInStorefront).toEqual([]);
  });

  it("filterByUrlToken retorna sólo el valor si token no es loadable", () => {
    const state = InitialAttributesStateResponse.empty();
    const token = new UrlToken(
      "channel",
      ["FOO"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );
    // Forzamos isLoadable a false solo para este test

    token.isLoadable = () => false;
    expect(state.filterByUrlToken(token)).toEqual([["FOO"]]);
  });

  it("filtra el array correcto segun el campo solo por slugs que están en token.value", () => {
    const state = new InitialAttributesStateResponse(
      [
        { slug: "A", label: "A", value: "A" },
        { slug: "B", label: "B", value: "B" },
        { slug: "C", label: "C", value: "C" }
      ]
    );
    const token = new UrlToken(
      "channel",
      ["B", "C", "X"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "B", label: "B", value: "B" },
      { slug: "C", label: "C", value: "C" }
    ]);
  });

  it("filtra el array correcto para otras keys (attributeType)", () => {
    const state = new InitialAttributesStateResponse(
      [],
      [{ slug: "foo", label: "foo", value: "foo" }, { slug: "bar", label: "bar", value: "bar" }],
      [],
      [],
      [],
      []
    );
    const token = new UrlToken(
      "attributeType",
      ["foo"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([{ slug: "foo", label: "foo", value: "foo" }]);
  });

  it("si el nombre es desconocido retorna [] cuando es loadable", () => {
    const state = InitialAttributesStateResponse.empty();
    const token = new UrlToken(
      "unknownField",
      ["anything"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([]);
  });

  it("no falla si los slugs son null o undefined", () => {
    const state = new InitialAttributesStateResponse(
      [
        { slug: null, label: "X", value: "X" },
        { slug: undefined as any, label: "Y", value: "Y" },
        { slug: "val", label: "val", value: "val" }
      ]
    );
    const token = new UrlToken(
      "channel",
      ["val"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );
    
    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([{ slug: "val", label: "val", value: "val" }]);
  });
});