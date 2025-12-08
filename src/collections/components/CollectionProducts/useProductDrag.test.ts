/* eslint-disable @typescript-eslint/no-require-imports */
import { act,renderHook } from "@testing-library/react-hooks";

import { useProductDrag } from "./useProductDrag";
import { useProductReorder } from "./useProductReorder";

// Mocks globales
jest.mock("./useProductReorder", () => ({
  useProductReorder: jest.fn(),
}));
jest.mock("@dnd-kit/core", () => ({
  useSensor: jest.fn(),
  useSensors: jest.fn(),
  PointerSensor: jest.fn(),
  KeyboardSensor: jest.fn(),
}));
jest.mock("@dnd-kit/sortable", () => ({
  arrayMove: jest.fn((arr, oldIdx, newIdx) => {
    // Simple array move mock (move element from oldIdx to newIdx)
    const copy = [...arr];
    const [removed] = copy.splice(oldIdx, 1);

    copy.splice(newIdx, 0, removed);
    
    return copy;
  }),
  sortableKeyboardCoordinates: jest.fn(),
}));

const productMock = (id: string, name: string): any => ({
  __typename: "Product" as const,
  id,
  name,
  productType: {
    __typename: "ProductType" as const,
    id: "ptype-" + id,
    name: `Type for ${name}`,
  },
  thumbnail: {
    __typename: "Image" as const,
    url: `/img/${id}.jpg`,
  },
  channelListings: [], // add proper mocks if you use this prop; empty is enough if not used in tests
});

const mockProducts = [
  productMock("1", "Product 1"),
  productMock("2", "Product 2"),
  productMock("3", "Product 3"),
];

const mockPagination = { page: 1 };

const mockMove = jest.fn();
const mockData = { loading: false };

const mockUseProductReorder = useProductReorder as jest.Mock;

beforeEach(() => {
  jest.clearAllMocks();
  mockUseProductReorder.mockReturnValue({ move: mockMove, data: mockData });
  require("@dnd-kit/core").useSensors.mockReturnValue("MOCK_SENSORS");
});

describe("useProductDrag", () => {
  it("sets initial items from products and returns correct fields", () => {
    const { result } = renderHook(() =>
      useProductDrag({ products: mockProducts, paginationState: mockPagination as any }),
    );

    expect(result.current.items).toEqual(mockProducts);
    expect(result.current.isSaving).toBe(false);
    expect(result.current.sensors).toBe("MOCK_SENSORS");
    expect(typeof result.current.handleDragEnd).toBe("function");
  });

  it("updates items if products prop changes", () => {
    const { result, rerender } = renderHook(
      ({ products }) =>
        useProductDrag({ products, paginationState: mockPagination as any }),
      { initialProps: { products: mockProducts } },
    );

    const newProducts = [
      { id: "1", name: "Product 1 Updated" },
      { id: "2", name: "Product 2" },
    ];

    rerender({ products: newProducts });
    expect(result.current.items).toEqual(newProducts);
  });

  it("does nothing if active.id equals over.id on drag end", () => {
    const { result } = renderHook(() =>
      useProductDrag({ products: mockProducts, paginationState: mockPagination as any }),
    );

    act(() => {
      result.current.handleDragEnd({ active: { id: "1" }, over: { id: "1" } } as any);
    });

    // move no debe ser llamado
    expect(mockMove).not.toHaveBeenCalled();
  });

  it("reorders items and calls move if ids are different", () => {
  const { result } = renderHook(() =>
    useProductDrag({ products: mockProducts, paginationState: mockPagination as any }),
  );
  // Mueve 1->2 (ids: 1,2,3 => 2,1,3)

  act(() => {
    result.current.handleDragEnd({
      active: { id: "1" },
      over: { id: "2" },
    } as any);
  });

  expect(mockMove).toHaveBeenCalled();

  const [calledArray, productId, diff] = mockMove.mock.calls[0];
  
  expect(calledArray.map((p: any) => p.id)).toEqual(["2", "1", "3"]);
  expect(productId).toBe("1");
  expect(diff).toBe(-1);
});
});