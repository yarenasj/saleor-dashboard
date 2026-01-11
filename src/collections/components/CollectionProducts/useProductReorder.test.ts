import { useReorderProductsInCollectionMutation } from "@dashboard/graphql";
import useNotifier from "@dashboard/hooks/useNotifier";
import { act, renderHook } from "@testing-library/react-hooks";
import { useIntl } from "react-intl";

import { useCollectionId } from "./useCollectionId";
import { useProductReorder } from "./useProductReorder";
import { useProductReorderOptimistic } from "./useProductReorderOptimistic";

jest.mock("@dashboard/graphql", () => ({
  useReorderProductsInCollectionMutation: jest.fn(),
}));

jest.mock("@dashboard/hooks/useNotifier", () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock("react-intl", () => {
  const actualIntl = jest.requireActual("react-intl") as typeof import("react-intl");

  return {
    __esModule: true,
    ...actualIntl,
    useIntl: jest.fn(),
  };
});

jest.mock("./useCollectionId", () => ({
  useCollectionId: jest.fn(),
}));

jest.mock("./useProductReorderOptimistic", () => ({
  useProductReorderOptimistic: jest.fn(),
}));

const mockedUseCollectionId = useCollectionId as jest.MockedFunction<typeof useCollectionId>;
const mockedUseProductReorderOptimistic =
  useProductReorderOptimistic as jest.MockedFunction<typeof useProductReorderOptimistic>;
const mockedUseReorderMutation =
  useReorderProductsInCollectionMutation as jest.MockedFunction<
    typeof useReorderProductsInCollectionMutation
  >;
const mockedUseNotifier = useNotifier as jest.MockedFunction<typeof useNotifier>;
const mockedUseIntl = useIntl as jest.MockedFunction<typeof useIntl>;

describe("useProductReorder", () => {
  beforeEach(() => {
    jest.resetAllMocks();

    mockedUseCollectionId.mockReturnValue("col-1");
    mockedUseNotifier.mockReturnValue(jest.fn() as any);
    mockedUseIntl.mockReturnValue({
      formatMessage: jest.fn(({ defaultMessage }) => defaultMessage),
    } as any);

    const reorderMock = jest.fn().mockResolvedValue({});

    mockedUseReorderMutation.mockReturnValue([reorderMock, { loading: false }] as any);

    const createForDroppedItem = jest.fn().mockReturnValue({ optimistic: true } as any);

    mockedUseProductReorderOptimistic.mockReturnValue({ createForDroppedItem } as any);
  });

  it("calls mutation with correct variables and optimistic response, then notifies", async () => {
    const notify = jest.fn();

    mockedUseNotifier.mockReturnValue(notify as any);

    const reorderMock = jest.fn().mockResolvedValue({});

    (mockedUseReorderMutation as jest.Mock).mockReturnValueOnce([
      reorderMock,
      { loading: false },
    ] as any);

    const createForDroppedItem = jest.fn().mockReturnValue({ optimistic: true } as any);
    
    mockedUseProductReorderOptimistic.mockReturnValueOnce({
      createForDroppedItem,
    } as any);

    const paginationState = { first: 10, after: "cursor" } as any;
    const { result } = renderHook(() => useProductReorder({ paginationState }));

    await act(async () => {
      await result.current.move([{ id: "p1" }] as any, "p1", 2);
    });

    expect(createForDroppedItem).toHaveBeenCalledWith([{ id: "p1" }], "p1");

    expect(reorderMock).toHaveBeenCalledWith({
      variables: {
        collectionId: "col-1",
        moves: [
          {
            productId: "p1",
            sortOrder: -2,
          },
        ],
        ...paginationState,
      },
      optimisticResponse: { optimistic: true },
    });

    expect(notify).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "success",
        text: "Product reordered",
      }),
    );
  });
});
