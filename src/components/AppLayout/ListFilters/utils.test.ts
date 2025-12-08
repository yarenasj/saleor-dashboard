import { getSelectedFilterAmount } from "./utils";

const menuMock = [
  { name: "name", label: "Name", active: false, multiple: false },
  { name: "status", label: "Status", active: false, multiple: false },
  { name: "city", label: "City", active: false, multiple: false }
];

describe("getSelectedFilterAmount", () => {
  it("retorna 0 si ningún filtro está activo", () => {
    const data = [
      { name: "name", label: "Name", active: false, multiple: false },
      { name: "status", label: "Status", active: false, multiple: false },
      { name: "city", label: "City", active: false, multiple: false },
    ];

    expect(getSelectedFilterAmount(menuMock, data)).toBe(0);
  });

  it("retorna la cantidad de filtros activos", () => {
    const data = [
      { name: "name", label: "Name", active: true, multiple: false },
      { name: "status", label: "Status", active: false, multiple: false },
      { name: "city", label: "City", active: true, multiple: false },
    ];
    
    expect(getSelectedFilterAmount(menuMock, data)).toBe(2);
  });

  it("ignora filtros del menú que no están en el data", () => {
    const data = [
      { name: "name", label: "Name", active: true, multiple: false }
    ];
    
    expect(getSelectedFilterAmount(menuMock, data)).toBe(1);
  });

  it("retorna 0 si no hay filtros en el menú", () => {
    const data = [
      { name: "name", label: "Name", active: true, multiple: false },
      { name: "status", label: "Status", active: true, multiple: false },
      { name: "city", label: "City", active: true, multiple: false },
    ];
    
    expect(getSelectedFilterAmount([], data)).toBe(0);
  });
});