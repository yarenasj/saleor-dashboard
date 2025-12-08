import { TokenType,UrlToken } from "@dashboard/components/ConditionalFilter/ValueProvider/UrlToken";

import { InitialStaffMembersStateResponse } from "./InitialStaffMembersState";

describe("InitialStaffMembersStateResponse", () => {
  it("empty() retorna staffMemberStatus vacío", () => {
    const state = InitialStaffMembersStateResponse.empty();

    expect(state.staffMemberStatus).toEqual([]);
  });

  it("filterByUrlToken retorna array/array si !token.isLoadable()", () => {
    const state = InitialStaffMembersStateResponse.empty();
    const token = new UrlToken(
      "staffMemberStatus",
      ["ACTIVE"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => false;
    expect(state.filterByUrlToken(token)).toEqual([["ACTIVE"]]);
  });

  it("filterByUrlToken filtra staffMemberStatus por slug", () => {
    const state = new InitialStaffMembersStateResponse([
      { slug: "ACTIVE", label: "Activo", value: "ACTIVE" },
      { slug: "INACTIVE", label: "Inactivo", value: "INACTIVE" }
    ]);
    const token = new UrlToken(
      "staffMemberStatus",
      ["ACTIVE"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "ACTIVE", label: "Activo", value: "ACTIVE" }
    ]);
  });

  it("filterByUrlToken retorna [] para campo desconocido", () => {
    const state = InitialStaffMembersStateResponse.empty();
    const token = new UrlToken(
      "unknown",
      ["X"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([]);
  });

  it("no falla si los slugs son null/undefined", () => {
    const state = new InitialStaffMembersStateResponse([
      { slug: null, label: "Nulo", value: "X" },
      { slug: undefined as any, label: "Undef", value: "Y" },
      { slug: "ALPHA", label: "Alpha", value: "ALPHA" }
    ]);
    const token = new UrlToken(
      "staffMemberStatus",
      ["ALPHA"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );
    
    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "ALPHA", label: "Alpha", value: "ALPHA" }
    ]);
  });
});