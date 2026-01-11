import { act, renderHook } from "@testing-library/react-hooks";

import { useProductDrag } from "./useProductDrag";
import { useProductReorder } from "./useProductReorder";
import { useSensor, useSensors, PointerSensor, KeyboardSensor } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";

jest.mock("./useProductReorder", () => ({
  useProductReorder: jest.fn(),
}));

jest.mock("@dnd-kit/core", () => ({
  __esModule: true,
  useSensor: jest.fn((sensor, options) => ({ sensor, options })),
  useSensors: jest.fn((...sensors) => sensors),
  PointerSensor: jest.fn(),
  KeyboardSensor: jest.fn(),
}));

jest.mock("@dnd-kit/sortable", () => ({
  __esModule: true,
  arrayMove: jest.fn((items: any[], from: number, to: number) => {
    const result = [...items];
    const [item] = result.splice(from, 1);
    result.splice(to, 0, item);
    return result;
  }),
  sortableKeyboardCoordinates: jest.fn(),
}));

const mockedUseProductReorder = useProductReorder as jest.MockedFunction<typeof useProductReorder>;
const mockedUseSensor = useSensor as jest.MockedFunction<typeof useSensor>;
const mockedUseSensors = useSensors as jest.MockedFunction<typeof useSensors>;

describe("useProductDrag", () => {
  beforeEach(() => {
    jest.resetAllMocks();

    mockedUseProductReorder.mockReturnValue({
      move: jest.fn(),
      data: { loading: false },
    } as any);
  });

  it("initializes items from products and exposes sensors", () => {
    const products = [
      { id: "p1" },
      { id: "p2" },
    ] as any;
    const paginationState = { first: 10 } as any;

    const { result } = renderHook(() =>
      useProductDrag({ products, paginationState }),
    );

    expect(result.current.items).toEqual(products);
    expect(result.current.isSaving).toBe(false);
    expect(mockedUseSensor).toHaveBeenCalledTimes(2);
    expect(mockedUseSensors).toHaveBeenCalled();
  });

  it("updates items when products prop changes", () => {
    const paginationState = { first: 10 } as any;

    const { result, rerender } = renderHook(
      (props: any) => useProductDrag(props),
      {
        initialProps: {
          products: [{ id: "p1" }] as any,
          paginationState,
        },
      },
    );

    expect(result.current.items).toEqual([{ id: "p1" }]);

    rerender({
      products: [{ id: "p2" }] as any,
      paginationState,
    });

    expect(result.current.items).toEqual([{ id: "p2" }]);
  });

  it("reorders items and calls move on drag end", () => {
    const move = jest.fn();
    mockedUseProductReorder.mockReturnValue({
      move,
      data: { loading: true },
    } as any);

    const products = [
      { id: "p1" },
      { id: "p2" },
      { id: "p3" },
    ] as any;

    const paginationState = { first: 10 } as any;

    const { result } = renderHook(() =>
      useProductDrag({ products, paginationState }),
    );

    act(() => {
      result.current.handleDragEnd({
        active: { id: "p1" },
        over: { id: "p3" },
      } as any);
    });

    expect(move).toHaveBeenCalled();

    const [, productIdArg, diffArg] = (move as jest.Mock).mock.calls[0];

    expect(productIdArg).toBe("p1");
    expect(diffArg).toBe(0 - 2);
  });

  it("does nothing when active and over ids are equal", () => {
    const move = jest.fn();
    mockedUseProductReorder.mockReturnValue({
      move,
      data: { loading: false },
    } as any);

    const products = [{ id: "p1" }] as any;
    const paginationState = { first: 10 } as any;

    const { result } = renderHook(() =>
      useProductDrag({ products, paginationState }),
    );

    act(() => {
      result.current.handleDragEnd({
        active: { id: "p1" },
        over: { id: "p1" },
      } as any);
    });

    expect(move).not.toHaveBeenCalled();
  });
});
