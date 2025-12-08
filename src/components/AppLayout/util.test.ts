import { extractQueryParams } from "./util";

describe("extractQueryParams", () => {
  it("extrae parámetro simple", () => {
    expect(extractQueryParams("page=2")).toEqual({ page: "2" });
  });

  it("extrae varios parámetros simples", () => {
    expect(extractQueryParams("foo=bar&page=2")).toEqual({ foo: "bar", page: "2" });
  });

  it("extrae arrays indexados", () => {
    expect(
      extractQueryParams("id[0]=10&id[1]=20")
    ).toEqual({ id: ["10", "20"] });
  });

  it("extrae arrays con brackets pero sin índice", () => {
    expect(
      extractQueryParams("tags[]=foo&tags[]=bar")
    ).toEqual({ tags: ["foo", "bar"] });
  });

  it("mezcla arrays y parámetros simples", () => {
    expect(
      extractQueryParams("foo=bar&id[0]=10&id[1]=20")
    ).toEqual({ foo: "bar", id: ["10", "20"] });
  });

  it("extrae arrays con valores vacíos", () => {
    expect(
      extractQueryParams("arr[]=")
    ).toEqual({ arr: [""] });
  });

  it("último valor simple sobreescribe parámetro si hay repes sin índices", () => {
    expect(
      extractQueryParams("foo=bar&foo=baz")
    ).toEqual({ foo: "baz" });
  });

  it("retorna objeto vacío si cadena vacía", () => {
    expect(extractQueryParams("")).toEqual({});
  });

  it("ignora falsos positivos de otros brackets", () => {
    expect(extractQueryParams("name[foo]=John")).toEqual({ "name[foo]": "John" });
  });
});