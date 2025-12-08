/* eslint-disable @typescript-eslint/no-require-imports */
import { act,renderHook } from "@testing-library/react-hooks";

import { useProductReorder } from "./useProductReorder";

// Mocks
jest.mock("@dashboard/graphql", () => ({
  useReorderProductsInCollectionMutation: jest.fn(),
}));
jest.mock("@dashboard/hooks/useNotifier", () => jest.fn());
jest.mock("react-intl", () => ({
  useIntl: jest.fn(() => ({
    formatMessage: jest.fn(msg => msg.defaultMessage || msg.id),
  })),
}));
jest.mock("./useCollectionId", () => ({
  useCollectionId: jest.fn(),
}));
jest.mock("./useProductReorderOptimistic", () => ({
  useProductReorderOptimistic: jest.fn(),
}));

const mockUseReorderMutation = require("@dashboard/graphql").useReorderProductsInCollectionMutation;
const mockUseNotifier = require("@dashboard/hooks/useNotifier");
const mockUseIntl = require("react-intl").useIntl;
const mockUseCollectionId = require("./useCollectionId").useCollectionId;
const mockUseProductReorderOptimistic = require("./useProductReorderOptimistic").useProductReorderOptimistic;

const mockReorder = jest.fn();
const mockData = { loading: false };
const mockNotify = jest.fn();
const mockIntl = { formatMessage: jest.fn(msg => msg.defaultMessage || msg.id) };

const fakePagination = { first: 10, after: null };
const fakeProducts = [
  { id: "prod1", name: "A" },
  { id: "prod2", name: "B" },
];

beforeEach(() => {
  jest.clearAllMocks();
  mockUseReorderMutation.mockReturnValue([mockReorder, mockData]);
  mockUseNotifier.mockReturnValue(mockNotify);
  mockUseIntl.mockReturnValue(mockIntl);
  mockUseCollectionId.mockReturnValue("COLL444");
  mockUseProductReorderOptimistic.mockReturnValue({
    createForDroppedItem: jest.fn(() => ({ optimistic: true })),
  });
});

describe("useProductReorder", () => {
  it("devuelve move y data", () => {
    const { result } = renderHook(() =>
      useProductReorder({ paginationState: fakePagination }),
    );

    expect(typeof result.current.move).toBe("function");
    expect(result.current.data).toBe(mockData);
  });

  it("llama reorder con variables y optimisticResponse, notifica después", async () => {
    mockReorder.mockResolvedValue({ data: {} });

    const { result } = renderHook(() =>
      useProductReorder({ paginationState: fakePagination }),
    );
    
    await act(async () => {
      await result.current.move(fakeProducts as any, "prod2", 2);
    });

    expect(mockReorder).toHaveBeenCalledWith({
      variables: {
        collectionId: "COLL444",
        moves: [{ productId: "prod2", sortOrder: -2 }],
        ...fakePagination,
      },
      optimisticResponse: { optimistic: true },
    });

    expect(mockNotify).toHaveBeenCalledWith({
      text: "Product reordered",
      status: "success",
    });
  });
});