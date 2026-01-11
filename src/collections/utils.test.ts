import {
  createChannelsChangeHandler,
  getAssignedProductIdsToCollection,
  getProductsFromSearchResults,
} from "@dashboard/collections/utils";

describe("createChannelsChangeHandler", () => {
  it("updates the matching channel and calls update + triggerChange", () => {
    const initial = [
      { id: "1", name: "A", isActive: false },
      { id: "2", name: "B", isActive: true },
    ] as any;
    const updateChannels = jest.fn();
    const triggerChange = jest.fn();

    const handler = createChannelsChangeHandler(initial, updateChannels, triggerChange);

    handler("2", { isActive: false } as any);

    expect(updateChannels).toHaveBeenCalledWith([
      initial[0],
      { id: "2", name: "B", isActive: false },
    ]);
    expect(triggerChange).toHaveBeenCalled();
  });
});

describe("getAssignedProductIdsToCollection", () => {
  const collection = { id: "col-1" } as any;

  it("returns empty object when queryData or collection is missing", () => {
    expect(getAssignedProductIdsToCollection(null as any, undefined)).toEqual({});
    expect(getAssignedProductIdsToCollection(collection, undefined)).toEqual({});
  });

  it("returns map of product ids assigned to the collection", () => {
    const queryData = {
      edges: [
        {
          node: {
            id: "p1",
            collections: [{ id: "col-1" }],
          },
        },
        {
          node: {
            id: "p2",
            collections: [{ id: "other" }],
          },
        },
      ],
    } as any;

    const result = getAssignedProductIdsToCollection(collection, queryData);

    expect(result).toEqual({ p1: true });
  });
});

describe("getProductsFromSearchResults", () => {
  it("returns empty array when searchResults or search field is missing", () => {
    expect(getProductsFromSearchResults(undefined)).toEqual([]);
    expect(getProductsFromSearchResults({} as any)).toEqual([]);
  });

  it("maps edges to items and filters out items without id", () => {
    const searchResults = {
      search: {
        edges: [
          { node: { id: "p1" } },
          { node: { id: null } },
        ],
      },
    } as any;

    const result = getProductsFromSearchResults(searchResults);

    expect(result).toEqual([{ id: "p1" }]);
  });
});
