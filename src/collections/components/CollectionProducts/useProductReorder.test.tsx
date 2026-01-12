import { useReorderProductsInCollectionMutation } from "@dashboard/graphql";
import { PaginationState } from "@dashboard/hooks/useLocalPaginator";
import useNotifier from "@dashboard/hooks/useNotifier";
import { renderHook } from "@testing-library/react-hooks";
import React from "react";
import { IntlProvider } from "react-intl";

import { useCollectionId } from "./useCollectionId";
import { useProductReorder } from "./useProductReorder";
import { useProductReorderOptimistic } from "./useProductReorderOptimistic";

jest.mock("@dashboard/graphql");
jest.mock("@dashboard/hooks/useNotifier");
jest.mock("./useCollectionId");
jest.mock("./useProductReorderOptimistic");

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <IntlProvider locale="en">{children}</IntlProvider>
);

describe("useProductReorder", () => {
  const mockReorderMutation = jest.fn();
  const mockNotify = jest.fn();
  const mockCreateForDroppedItem = jest.fn();
  const mockPaginationState: PaginationState = {
    first: 10,
    after: null,
    last: null,
    before: null,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useReorderProductsInCollectionMutation as jest.Mock).mockReturnValue([
      mockReorderMutation,
      { loading: false },
    ]);
    (useNotifier as jest.Mock).mockReturnValue(mockNotify);
    (useCollectionId as jest.Mock).mockReturnValue("collection-1");
    (useProductReorderOptimistic as jest.Mock).mockReturnValue({
      createForDroppedItem: mockCreateForDroppedItem,
    });
    mockCreateForDroppedItem.mockReturnValue({ optimisticResponse: {} });
  });

  it("should call reorder mutation with correct variables", async () => {
    const { result } = renderHook(() => useProductReorder({ paginationState: mockPaginationState }), {
      wrapper,
    });

    const products = [
      { id: "1", name: "Product 1" },
      { id: "2", name: "Product 2" },
    ];

    await result.current.move(products as any, "1", -1);

    expect(mockReorderMutation).toHaveBeenCalledWith({
      variables: {
        collectionId: "collection-1",
        moves: [
          {
            productId: "1",
            sortOrder: 1,
          },
        ],
        ...mockPaginationState,
      },
      optimisticResponse: { optimisticResponse: {} },
    });
  });

  it("should notify after successful reorder", async () => {
    const { result } = renderHook(() => useProductReorder({ paginationState: mockPaginationState }), {
      wrapper,
    });

    const products = [{ id: "1", name: "Product 1" }];

    await result.current.move(products as any, "1", -1);

    expect(mockNotify).toHaveBeenCalledWith({
      text: expect.any(String),
      status: "success",
    });
  });

  it("should calculate sortOrder correctly", async () => {
    const { result } = renderHook(() => useProductReorder({ paginationState: mockPaginationState }), {
      wrapper,
    });

    const products = [{ id: "1" }];

    await result.current.move(products as any, "1", 3);

    expect(mockReorderMutation).toHaveBeenCalledWith({
      variables: {
        collectionId: "collection-1",
        moves: [
          {
            productId: "1",
            sortOrder: -3,
          },
        ],
        ...mockPaginationState,
      },
      optimisticResponse: { optimisticResponse: {} },
    });
  });

  it("should use collection id from useCollectionId", async () => {
    (useCollectionId as jest.Mock).mockReturnValue("custom-collection-id");

    const { result } = renderHook(() => useProductReorder({ paginationState: mockPaginationState }), {
      wrapper,
    });

    const products = [{ id: "1" }];

    await result.current.move(products as any, "1", -1);

    expect(mockReorderMutation).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: expect.objectContaining({
          collectionId: "custom-collection-id",
        }),
      }),
    );
  });

  it("should create optimistic response", async () => {
    const { result } = renderHook(() => useProductReorder({ paginationState: mockPaginationState }), {
      wrapper,
    });

    const products = [
      { id: "1", name: "Product 1" },
      { id: "2", name: "Product 2" },
    ];

    await result.current.move(products as any, "1", -1);

    expect(mockCreateForDroppedItem).toHaveBeenCalledWith(products, "1");
  });

  it("should return move function and data", () => {
    const { result } = renderHook(() => useProductReorder({ paginationState: mockPaginationState }), {
      wrapper,
    });

    expect(result.current).toHaveProperty("move");
    expect(result.current).toHaveProperty("data");
    expect(typeof result.current.move).toBe("function");
  });

  it("should handle different shift values", async () => {
    const { result } = renderHook(() => useProductReorder({ paginationState: mockPaginationState }), {
      wrapper,
    });

    const products = [{ id: "1" }];

    await result.current.move(products as any, "1", 5);

    expect(mockReorderMutation).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: expect.objectContaining({
          moves: [
            {
              productId: "1",
              sortOrder: -5,
            },
          ],
        }),
      }),
    );
  });

  it("should include pagination state in variables", async () => {
    const customPaginationState: PaginationState = {
      first: null,
      after: null,
      last: 20,
      before: "cursor-123",
    };

    const { result } = renderHook(() => useProductReorder({ paginationState: customPaginationState }), {
      wrapper,
    });

    const products = [{ id: "1" }];

    await result.current.move(products as any, "1", -1);

    expect(mockReorderMutation).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: expect.objectContaining(customPaginationState),
      }),
    );
  });
});
