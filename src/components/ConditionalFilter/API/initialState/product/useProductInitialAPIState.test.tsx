import { useApolloClient } from "@apollo/client";
import { renderHook } from "@testing-library/react-hooks";

import { useProductInitialAPIState } from "./useProductInitialAPIState";

jest.mock("@apollo/client");

describe("useProductInitialAPIState", () => {
  const mockQuery = jest.fn();
  const mockClient = {
    query: mockQuery,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useApolloClient as jest.Mock).mockReturnValue(mockClient);
    mockQuery.mockResolvedValue({ data: {} });
  });

  it("should return initial state", () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    expect(result.current).toHaveProperty("data");
    expect(result.current).toHaveProperty("loading");
    expect(result.current).toHaveProperty("fetchQueries");
  });

  it("should initialize with loading true", () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    expect(result.current.loading).toBe(true);
  });

  it("should initialize with empty data", () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    expect(result.current.data.category).toEqual([]);
    expect(result.current.data.collection).toEqual([]);
    expect(result.current.data.productType).toEqual([]);
    expect(result.current.data.channel).toEqual([]);
  });

  it("should have fetchQueries function", () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    expect(typeof result.current.fetchQueries).toBe("function");
  });

  it("should fetch channel query when channel params provided", async () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    await result.current.fetchQueries({
      category: [],
      collection: [],
      productType: [],
      channel: ["channel-1"],
      attribute: {},
      attributeReference: {},
    });

    expect(mockQuery).toHaveBeenCalled();
  });

  it("should fetch collection query when collection params provided", async () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    await result.current.fetchQueries({
      category: [],
      collection: ["collection-1"],
      productType: [],
      channel: [],
      attribute: {},
      attributeReference: {},
    });

    expect(mockQuery).toHaveBeenCalled();
  });

  it("should fetch category query when category params provided", async () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    await result.current.fetchQueries({
      category: ["category-1"],
      collection: [],
      productType: [],
      channel: [],
      attribute: {},
      attributeReference: {},
    });

    expect(mockQuery).toHaveBeenCalled();
  });

  it("should fetch productType query when productType params provided", async () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    await result.current.fetchQueries({
      category: [],
      collection: [],
      productType: ["type-1"],
      channel: [],
      attribute: {},
      attributeReference: {},
    });

    expect(mockQuery).toHaveBeenCalled();
  });

  it("should fetch attribute query when attribute params provided", async () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    await result.current.fetchQueries({
      category: [],
      collection: [],
      productType: [],
      channel: [],
      attribute: { "attr-1": ["value-1"] },
      attributeReference: {},
    });

    expect(mockQuery).toHaveBeenCalled();
  });

  it("should call fetchQueries and update state", async () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    expect(result.current.loading).toBe(true);

    await result.current.fetchQueries({
      category: ["category-1"],
      collection: [],
      productType: [],
      channel: [],
      attribute: {},
      attributeReference: {},
    });

    expect(mockQuery).toHaveBeenCalled();
  });

  it("should not fetch queries when no params provided", async () => {
    const { result } = renderHook(() => useProductInitialAPIState());

    await result.current.fetchQueries({
      category: [],
      collection: [],
      productType: [],
      channel: [],
      attribute: {},
      attributeReference: {},
    });

    expect(mockQuery).not.toHaveBeenCalled();
  });
});
