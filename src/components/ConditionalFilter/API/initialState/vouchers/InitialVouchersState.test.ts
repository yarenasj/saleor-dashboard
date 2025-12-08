import { TokenType,UrlToken } from "@dashboard/components/ConditionalFilter/ValueProvider/UrlToken";

import { InitialVouchersStateResponse } from "./InitialVouchersState";

describe("InitialVouchersStateResponse", () => {
  it("empty() retorna todos los arrays vacíos", () => {
    const state = InitialVouchersStateResponse.empty();

    expect(state.channels).toEqual([]);
    expect(state.discountType).toEqual([]);
    expect(state.voucherStatus).toEqual([]);
  });

  it("filterByUrlToken retorna token.value para campo de fecha", () => {
    const state = InitialVouchersStateResponse.empty();
    const token = new UrlToken(
      "started",
      ["2023-01-01"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    expect(state.filterByUrlToken(token)).toEqual(["2023-01-01"]);
  });

  it("filterByUrlToken retorna array/array si !token.isLoadable()", () => {
    const state = InitialVouchersStateResponse.empty();
    const token = new UrlToken(
      "channel",
      ["web"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => false;
    expect(state.filterByUrlToken(token)).toEqual([["web"]]);
  });

  it("filterByUrlToken filtra channels por slug", () => {
    const state = new InitialVouchersStateResponse([
      { slug: "web", label: "Web", value: "web" },
      { slug: "store", label: "Tienda", value: "store" }
    ]);
    const token = new UrlToken(
      "channel",
      ["web"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "web", label: "Web", value: "web" }
    ]);
  });

  it("filterByUrlToken filtra discountType por slug", () => {
    const state = new InitialVouchersStateResponse(
      [],
      [
        { slug: "percentage", label: "Porcentaje", value: "percentage" },
        { slug: "fixed", label: "Fijo", value: "fixed" }
      ]
    );
    const token = new UrlToken(
      "discountType",
      ["fixed"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "fixed", label: "Fijo", value: "fixed" }
    ]);
  });

  it("filterByUrlToken filtra voucherStatus por slug", () => {
    const state = new InitialVouchersStateResponse(
      [],
      [],
      [
        { slug: "active", label: "Activo", value: "active" },
        { slug: "inactive", label: "Inactivo", value: "inactive" }
      ]
    );
    const token = new UrlToken(
      "voucherStatus",
      ["active"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "active", label: "Activo", value: "active" }
    ]);
  });

  it("filterByUrlToken retorna [] para campo desconocido", () => {
    const state = InitialVouchersStateResponse.empty();
    const token = new UrlToken(
      "notexists",
      ["nada"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );

    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([]);
  });

  it("no falla si los slugs son null o undefined", () => {
    const state = new InitialVouchersStateResponse([
      { slug: null, label: "Nulo", value: "nulo" },
      { slug: undefined as any, label: "Undef", value: "undef" },
      { slug: "alpha", label: "Alpha", value: "alpha" }
    ]);
    const token = new UrlToken(
      "channel",
      ["alpha"],
      TokenType.ATTRIBUTE_MULTISELECT,
      "dummy"
    );
    
    token.isLoadable = () => true;
    expect(state.filterByUrlToken(token)).toEqual([
      { slug: "alpha", label: "Alpha", value: "alpha" }
    ]);
  });
});