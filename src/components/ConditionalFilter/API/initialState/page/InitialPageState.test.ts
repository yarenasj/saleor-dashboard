import { TokenType,UrlToken } from "@dashboard/components/ConditionalFilter/ValueProvider/UrlToken";

import { InitialPageStateResponse } from "./InitialPageState";

describe("InitialPageStateResponse", () => {
  it("empty() devuelve pageTypes vacío", () => {
    const state = InitialPageStateResponse.empty();

    expect(state.pageTypes).toEqual([]);
  });

  it("filterByUrlToken retorna array de valores si token no es loadable", () => {
    const state = InitialPageStateResponse.empty();
    const token = new UrlToken("pageTypes", ["ONE"], TokenType.ATTRIBUTE_MULTISELECT, "dummy");

    token.isLoadable = () => false;
    expect(state.filterByUrlToken(token)).toEqual([["ONE"]]);
  });

  it("filterByUrlToken filtra pageTypes por slugs presentes en value", () => {
    const state = new InitialPageStateResponse(
      [
        { slug: "A", label: "A", value: "A" },
        { slug: "B", label: "B", value: "B" },
        { slug: "C", label: "C", value: "C" }
      ]
    );
    const token = new UrlToken(
      "pageTypes",
      ["C", "A"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "A", label: "A", value: "A" },
      { slug: "C", label: "C", value: "C" }
    ]);
  });

  it("devuelve [] si el campo es desconocido aunque sea loadable", () => {
    const state = InitialPageStateResponse.empty();
    const token = new UrlToken(
      "doesnotexist",
      ["Z"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([]);
  });

  it("no falla si los slugs son null o undefined", () => {
    const state = new InitialPageStateResponse(
      [
        { slug: null, label: "X", value: "X" },
        { slug: undefined as any, label: "Y", value: "Y" },
        { slug: "D", label: "D", value: "D" }
      ]
    );
    const token = new UrlToken(
      "pageTypes",
      ["D"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );
    
    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([{ slug: "D", label: "D", value: "D" }]);
  });
});