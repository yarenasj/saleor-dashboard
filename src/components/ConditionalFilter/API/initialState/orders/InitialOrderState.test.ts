import { TokenType, UrlToken } from "@dashboard/components/ConditionalFilter/ValueProvider/UrlToken";

import { InitialOrderStateResponse } from "./InitialOrderState";


describe("InitialOrderStateResponse", () => {
  it("empty() devuelve todos los arrays/campos vacíos", () => {
    const state = InitialOrderStateResponse.empty();
    
    expect(state.paymentStatus).toEqual([]);
    expect(state.status).toEqual([]);
    expect(state.authorizeStatus).toEqual([]);
    expect(state.chargeStatus).toEqual([]);
    expect(state.channels).toEqual([]);
    expect(state.isClickAndCollect).toEqual([]);
    expect(state.isPreorder).toEqual([]);
    expect(state.giftCardBought).toEqual([]);
    expect(state.giftCardUsed).toEqual([]);
    expect(state.created).toEqual([]);
    expect(state.updatedAt).toEqual([]);
    expect(state.ids).toEqual([]);
  });

  it("si el campo es fecha, retorna value directamente (campo 'created')", () => {
    const state = InitialOrderStateResponse.empty();
    const token = new UrlToken(
      "created",
      ["2024-01-01", "2024-02-02"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    expect(state.filterByUrlToken(token)).toEqual(["2024-01-01", "2024-02-02"]);
  });

  it("si el campo es fecha, retorna value directamente (campo 'updatedAt' y string)", () => {
    const state = InitialOrderStateResponse.empty();
    const token = new UrlToken(
      "updatedAt",
      "2024-03-01",
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    expect(state.filterByUrlToken(token)).toEqual("2024-03-01");
  });

  it("filterByUrlToken retorna el valor crudo como array si no es loadable", () => {
    const state = InitialOrderStateResponse.empty();
    const token = new UrlToken(
      "status",
      ["FOO"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => false;
    // Por el bug original, devuelve array de arrays
    expect(state.filterByUrlToken(token)).toEqual([["FOO"]]);
  });

  it("filtra entries de status por los slugs existentes en value", () => {
    const state = new InitialOrderStateResponse(
      [],
      [ // status array
        { slug: "A", label: "A", value: "A" },
        { slug: "B", label: "B", value: "B" },
        { slug: "C", label: "C", value: "C" }
      ]
    );
    const token = new UrlToken(
      "status",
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

  it("campo desconocido retorna [] si es loadable", () => {
    const state = InitialOrderStateResponse.empty();
    const token = new UrlToken(
      "foobar",
      ["X"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([]);
  });

  it("no falla si los slugs son null o undefined", () => {
    const state = new InitialOrderStateResponse(
      [],
      [ // status array
        { slug: null, label: "X", value: "X" },
        { slug: undefined as any, label: "Y", value: "Y" },
        { slug: "val", label: "val", value: "val" }
      ]
    );
    const token = new UrlToken(
      "status",
      ["val"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );
    
    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([{ slug: "val", label: "val", value: "val" }]);
  });
});