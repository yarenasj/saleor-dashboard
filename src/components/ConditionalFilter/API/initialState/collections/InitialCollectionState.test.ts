import { TokenType, UrlToken } from "@dashboard/components/ConditionalFilter/ValueProvider/UrlToken";

import { InitialCollectionStateResponse } from "./InitialCollectionState";

describe("InitialCollectionStateResponse", () => {
  it("empty() devuelve todos los arrays vacíos", () => {
    const state = InitialCollectionStateResponse.empty();

    expect(state.channel).toEqual([]);
    expect(state.published).toEqual([]);
    expect(state.metadata).toEqual([]);
  });

  it("filterByUrlToken retorna solo el valor si token no es loadable", () => {
    const state = InitialCollectionStateResponse.empty();
    const token = new UrlToken(
      "channel",
      ["FOO"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => false;
    // Ver nota: actualmente retorna [["FOO"]]
    expect(state.filterByUrlToken(token)).toEqual([["FOO"]]);
  });

  it("filtra correctamente channels por slugs dentro de value array", () => {
    const state = new InitialCollectionStateResponse(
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

  it("filtra correctamente published con token.value=string (no array)", () => {
    const state = new InitialCollectionStateResponse(
      [],
      [
        { slug: "published", label: "Quizá", value: "Quizá" },
        { slug: "no", label: "No", value: "No" }
      ]
    );
    const token = new UrlToken("published", "no", TokenType.ATTRIBUTE_MULTISELECT, "dummy");

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "no", label: "No", value: "No" }
    ]);
  });

  it("campo desconocido retorna [] cuando es loadable", () => {
    const state = InitialCollectionStateResponse.empty();
    const token = new UrlToken(
      "foobar",
      ["anything"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([]);
  });

  it("no falla si los slugs son null o undefined", () => {
    const state = new InitialCollectionStateResponse(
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