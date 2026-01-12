import { PaginationState } from "@dashboard/hooks/useLocalPaginator";
import { renderHook } from "@testing-library/react-hooks";

import { useProductDrag } from "./useProductDrag";
import { useProductReorder } from "./useProductReorder";

jest.mock("./useProductReorder");
jest.mock("@dnd-kit/core", () => ({
  useSensor: jest.fn(),
  useSensors: jest.fn(() => []),
  PointerSensor: jest.fn(),
  KeyboardSensor: jest.fn(),
}));
jest.mock("@dnd-kit/sortable", () => ({
  arrayMove: jest.fn((arr, oldIndex, newIndex) => {
    const newArr = [...arr];
    const [item] = newArr.splice(oldIndex, 1);

    newArr.splice(newIndex, 0, item);

    return newArr;
  }),
  sortableKeyboardCoordinates: jest.fn(),
}));

describe("useProductDrag", () => {
  const mockMove = jest.fn();
  const mockProducts = [
    { id: "1", name: "Product 1" },
    { id: "2", name: "Product 2" },
    { id: "3", name: "Product 3" },
  ];
  const mockPaginationState: PaginationState = {
    first: 10,
    after: null,
    last: null,
    before: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useProductReorder as jest.Mock).mockReturnValue({
      move: mockMove,
      data: { loading: false },
    });
  });

  it("should initialize with products", () => {
    const { result } = renderHook(() =>
      useProductDrag({
        products: mockProducts as any,
        paginationState: mockPaginationState,
      }),
    );

    expect(result.current.items).toEqual(mockProducts);
  });

  it("should update items when products change", () => {
    const { result, rerender } = renderHook(
      ({ products }) =>
        useProductDrag({
          products,
          paginationState: mockPaginationState,
        }),
      {
        initialProps: { products: mockProducts as any },
      },
    );

    const newProducts = [{ id: "4", name: "Product 4" }];

    rerender({ products: newProducts as any });

    expect(result.current.items).toEqual(newProducts);
  });

  it("should handle drag end event", () => {
    const { result } = renderHook(() =>
      useProductDrag({
        products: mockProducts as any,
        paginationState: mockPaginationState,
      }),
    );

    const event = {
      active: { id: "1" },
      over: { id: "3" },
    };

    result.current.handleDragEnd(event as any);

    expect(mockMove).toHaveBeenCalled();
  });

  it("should not call move when active and over are the same", () => {
    const { result } = renderHook(() =>
      useProductDrag({
        products: mockProducts as any,
        paginationState: mockPaginationState,
      }),
    );

    const event = {
      active: { id: "1" },
      over: { id: "1" },
    };

    result.current.handleDragEnd(event as any);

    expect(mockMove).not.toHaveBeenCalled();
  });

  it("should call move even when over is null", () => {
    const { result } = renderHook(() =>
      useProductDrag({
        products: mockProducts as any,
        paginationState: mockPaginationState,
      }),
    );

    const event = {
      active: { id: "1" },
      over: null,
    };

    result.current.handleDragEnd(event as any);

    expect(mockMove).toHaveBeenCalled();
  });

  it("should return loading state from useProductReorder", () => {
    (useProductReorder as jest.Mock).mockReturnValue({
      move: mockMove,
      data: { loading: true },
    });

    const { result } = renderHook(() =>
      useProductDrag({
        products: mockProducts as any,
        paginationState: mockPaginationState,
      }),
    );

    expect(result.current.isSaving).toBe(true);
  });

  it("should return sensors", () => {
    const { result } = renderHook(() =>
      useProductDrag({
        products: mockProducts as any,
        paginationState: mockPaginationState,
      }),
    );

    expect(result.current.sensors).toBeDefined();
  });

  it("should calculate diff correctly", () => {
    const { result } = renderHook(() =>
      useProductDrag({
        products: mockProducts as any,
        paginationState: mockPaginationState,
      }),
    );

    const event = {
      active: { id: "1" },
      over: { id: "3" },
    };

    result.current.handleDragEnd(event as any);

    expect(mockMove).toHaveBeenCalledWith(expect.any(Array), "1", expect.any(Number));
  });

  it("should update items after drag", () => {
    const { result } = renderHook(() =>
      useProductDrag({
        products: mockProducts as any,
        paginationState: mockPaginationState,
      }),
    );

    const event = {
      active: { id: "1" },
      over: { id: "3" },
    };

    result.current.handleDragEnd(event as any);

    expect(result.current.items).toBeDefined();
    expect(result.current.items.length).toBe(3);
  });
});
