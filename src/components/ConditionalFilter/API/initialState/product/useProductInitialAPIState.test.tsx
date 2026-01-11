import { act, renderHook } from "@testing-library/react-hooks";
import { useApolloClient } from "@apollo/client";

import { useProductInitialAPIState } from "./useProductInitialAPIState";
import { InitialProductStateResponse } from "./InitialProductStateResponse";
import {
  createInitialProductStateFromData,
  mergeInitialProductsStateReferenceAttributes,
} from "../helpers";

jest.mock("@apollo/client", () => {
  const actual = jest.requireActual("@apollo/client");

  return {
    __esModule: true,
    ...actual,
    useApolloClient: jest.fn(),
  };
});

jest.mock("../helpers", () => ({
  createInitialProductStateFromData: jest.fn(),
  mergeInitialProductsStateReferenceAttributes: jest.fn((state, choices) => state),
}));

const mockedUseApolloClient = useApolloClient as jest.MockedFunction<typeof useApolloClient>;
const mockedCreateInitialProductStateFromData =
  createInitialProductStateFromData as jest.MockedFunction<typeof createInitialProductStateFromData>;
const mockedMergeInitialProductsStateReferenceAttributes =
  mergeInitialProductsStateReferenceAttributes as jest.MockedFunction<
    typeof mergeInitialProductsStateReferenceAttributes
  >;

describe("useProductInitialAPIState", () => {
  beforeEach(() => {
    jest.resetAllMocks();

    const queryMock = jest.fn().mockResolvedValue({ data: {} });

    mockedUseApolloClient.mockReturnValue({ query: queryMock } as any);

    mockedCreateInitialProductStateFromData.mockReturnValue({
      category: [
        { label: "Cat A", value: "cat-a", slug: "cat-a" },
      ],
      attribute: {
        attr: {
          choices: [],
          inputType: "DROPDOWN" as any,
          label: "Attr",
          slug: "attr",
          value: "attr-id",
        },
      },
      channel: [],
      collection: [],
      productType: [],
      isAvailable: [],
      isPublished: [],
      isVisibleInListing: [],
      hasCategory: [],
      giftCard: [],
    } as any);
  });

  it("initializes with empty product state and loading true", () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    expect(result.current.data).toBeInstanceOf(InitialProductStateResponse);
    expect(result.current.data.category).toEqual([]);
    expect(result.current.loading).toBe(true);
  });

  it("fetchQueries builds product state from API and reference attributes", async () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    await act(async () => {
      await result.current.fetchQueries({
        category: ["cat-a"],
        collection: ["col-a"],
        productType: ["type-a"],
        channel: ["channel-a"],
        attribute: { attr: ["val"] },
        attributeReference: {},
      } as any);
    });

    expect(mockedUseApolloClient().query).toHaveBeenCalled();
    expect(mockedCreateInitialProductStateFromData).toHaveBeenCalled();

    expect(result.current.loading).toBe(false);
    expect(result.current.data).toBeInstanceOf(InitialProductStateResponse);
    expect(result.current.data.category).toEqual([
      { label: "Cat A", value: "cat-a", slug: "cat-a" },
    ]);
  });
});
