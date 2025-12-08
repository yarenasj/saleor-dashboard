import { TokenType,UrlToken } from "@dashboard/components/ConditionalFilter/ValueProvider/UrlToken";

import { InitialProductTypesStateResponse } from "./InitialProductTypesState";

describe("InitialProductTypesStateResponse", () => {
  it("empty() retorna ambos arrays vacíos", () => {
    const state = InitialProductTypesStateResponse.empty();

    expect(state.typeOfProduct).toEqual([]);
    expect(state.configurable).toEqual([]);
  });

  it("filterByUrlToken retorna array/array si !token.isLoadable()", () => {
    const state = InitialProductTypesStateResponse.empty();
    const token = new UrlToken(
      "typeOfProduct",
      ["simple"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => false;
    expect(state.filterByUrlToken(token)).toEqual([["simple"]]);
  });

  it("filterByUrlToken filtra typeOfProduct por slug", () => {
    const state = new InitialProductTypesStateResponse(
      [
        { slug: "simple", label: "Simple", value: "simple" },
        { slug: "config", label: "Config", value: "config" }
      ]
    );
    const token = new UrlToken(
      "typeOfProduct",
      ["simple"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "simple", label: "Simple", value: "simple" }
    ]);
  });

  it("filterByUrlToken filtra configurable por slug", () => {
    const state = new InitialProductTypesStateResponse(
      [],
      [
        { slug: "yes", label: "Yes", value: "yes" },
        { slug: "no", label: "No", value: "no" }
      ]
    );
    const token = new UrlToken(
      "configurable",
      ["yes"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "yes", label: "Yes", value: "yes" }
    ]);
  });

  it("filterByUrlToken retorna [] para campo no existente", () => {
    const state = InitialProductTypesStateResponse.empty();
    const token = new UrlToken(
      "doesnotexist",
      ["nope"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([]);
  });

  it("no falla si los slugs son null o undefined", () => {
    const state = new InitialProductTypesStateResponse([
      { slug: null, label: "X", value: "X" },
      { slug: undefined as any, label: "Y", value: "Y" },
      { slug: "alpha", label: "Alpha", value: "alpha" }
    ]);
    const token = new UrlToken("typeOfProduct", ["alpha"], TokenType.ATTRIBUTE_MULTISELECT, "dummy");
    
    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "alpha", label: "Alpha", value: "alpha" }
    ]);
  });
});