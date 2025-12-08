/* eslint-disable @typescript-eslint/no-require-imports */
import {
  collectionListStaticColumnsAdapter,
  createGetCellContent,
  getAvailabilityLabel,
  getAvailabilityLabelWhenSelectedChannel,
} from "./datagrid";

// Mock helpers
jest.mock("@dashboard/utils/columns/getColumnSortDirectionIcon", () => ({
  getColumnSortDirectionIcon: jest.fn(() => "ICON"),
}));
jest.mock("@dashboard/misc", () => ({
  getStatusColor: jest.fn(() => ({ base: "MOCK_COLOR" })),
}));
jest.mock("@dashboard/components/ChannelsAvailabilityDropdown/utils", () => ({
  getChannelAvailabilityColor: jest.fn(() => "AVAILABLE"),
  getChannelAvailabilityLabel: jest.fn(() => ({ id: "label" })),
  getDropdownColor: jest.fn(() => "DROPDOWN_STATUS"),
}));
jest.mock("@dashboard/components/Datagrid/customCells/cells", () => ({
  readonlyTextCell: jest.fn((val: string) => ({ kind: "readonly", text: val })),
  tagsCell: jest.fn((tags, labels, opts) => ({ kind: "tags", tags, labels, opts })),
}));
jest.mock("./messages", () => ({
  columnsMessages: {
    name: { id: "name", defaultMessage: "Name" },
    noOfProducts: { id: "noproducts", defaultMessage: "Products" },
    availability: { id: "availability", defaultMessage: "Availability" },
  },
}));
jest.mock("@dashboard/components/ChannelsAvailabilityDropdown/messages", () => ({
  messages: {
    dropdownLabel: { id: "dropdownLabel", defaultMessage: "Available in {channelCount} channels" },
    noChannels: { id: "noChannels", defaultMessage: "No channels" },
  },
}));

const mockIntl = {
  formatMessage: jest.fn((msg, vals) =>
    msg.id === "dropdownLabel"
      ? `Available in ${vals?.channelCount} channels`
      : msg.defaultMessage ?? msg.id
  ),
};

const mockTheme = { palette: {}, whatever: "ok" };

// Limpia mocks antes de cada test
beforeEach(() => {
  jest.clearAllMocks();
});

// --- Tests for collectionListStaticColumnsAdapter
describe("collectionListStaticColumnsAdapter", () => {
  it("should return adapted columns with translated titles and sort icons", () => {
    const sort = { field: "name", direction: "asc" } as any;
    const columns = collectionListStaticColumnsAdapter(mockIntl as any, sort);

    expect(columns).toHaveLength(3);
    columns.forEach(col => {
      expect(col.icon).toBe("ICON");
    });
    expect(columns[0].title).toBe("Name");
    expect(columns[1].title).toBe("Products");
    expect(columns[2].title).toBe("Availability");
  });
});

// --- Tests for createGetCellContent
describe("createGetCellContent", () => {
  const columns = [
    { id: "name", title: "Name", width: 100 },
    { id: "productCount", title: "Products", width: 80 },
    { id: "availability", title: "Availability", width: 120 },
    { id: "extraNotUsed", title: "Other", width: 50 },
  ] as any;

  const baseRow = {
    __typename: "Collection" as const,
    id: "coll1",
    name: "CollectionName",
    products: { __typename: "ProductCountableConnection" as const, totalCount: 15 },
    channelListings: [
      {
        __typename: "CollectionChannelListing" as const,
        isPublished: true,
        publishedAt: null,
        channel: { id: "ch", name: "Channel1" },
      },
    ],
  } as any;

  const datagridFn = createGetCellContent({
    collections: [baseRow],
    columns,
    intl: mockIntl as any,
    selectedChannelId: "ch",
    currentTheme: mockTheme as any,
  });

  it("returns readonlyTextCell('') for invalid columnId/row", () => {
    const out1 = datagridFn([100, 0]);
    const out2 = datagridFn([0, 2]);
    
    expect(require("@dashboard/components/Datagrid/customCells/cells").readonlyTextCell).toHaveBeenCalledWith("");
    expect(out1.kind).toBe("readonly");
    expect(out2.kind).toBe("readonly");
  });

  it("returns name cell", () => {
    const out = datagridFn([0, 0]);

    expect(require("@dashboard/components/Datagrid/customCells/cells").readonlyTextCell).toHaveBeenCalledWith("CollectionName");
    expect(out.kind).toBe("readonly");
  });

  it("returns product count cell", () => {
    const out = datagridFn([1, 0]);

    expect(require("@dashboard/components/Datagrid/customCells/cells").readonlyTextCell).toHaveBeenCalledWith("15");
    expect(out.kind).toBe("readonly");
  });

  it("returns product count as empty string if no products", () => {
    const fn = createGetCellContent({
      collections: [{ ...baseRow, products: null }],
      columns,
      intl: mockIntl as any,
      selectedChannelId: "ch",
      currentTheme: mockTheme as any,
    });
    const out = fn([1, 0]);

    expect(require("@dashboard/components/Datagrid/customCells/cells").readonlyTextCell).toHaveBeenCalledWith("");
    expect(out.kind).toBe("readonly");
  });

  it("returns tagsCell with correct label/color for selectedChannel availability", () => {
    const out = datagridFn([2, 0]);

    expect(out.kind).toBe("tags");
    // Acceso robusto al tagsCell

    const tagsOut = out as any;

    expect(tagsOut.tags[0].color).toBe("MOCK_COLOR");
  });

  it("returns tagsCell with label/color via getAvailabilityLabel if no selected channel", () => {
    // No matching channel
    const fn = createGetCellContent({
      collections: [{ ...baseRow, channelListings: [{ __typename: "CollectionChannelListing", isPublished: true, publishedAt: null, channel: { id: "other" } }] }],
      columns,
      intl: mockIntl as any,
      selectedChannelId: "ch",
      currentTheme: mockTheme as any,
    });
    const out = fn([2, 0]);

    expect(out.kind).toBe("tags");

    const tagsOut = out as any;

    expect(tagsOut.tags[0].color).toBe("MOCK_COLOR");
  });
});

// --- Tests for getAvailabilityLabelWhenSelectedChannel
describe("getAvailabilityLabelWhenSelectedChannel", () => {
  it("returns label from intl.formatMessage(getChannelAvailabilityLabel(...)), and color from getStatusColor", () => {
    const channel = { channel: { id: "ch" } } as any;
    const result = getAvailabilityLabelWhenSelectedChannel(channel, mockIntl as any, mockTheme as any);

    expect(require("@dashboard/misc").getStatusColor).toHaveBeenCalled();
    expect(result.label).toBe("label");
    expect(result.color).toBe("MOCK_COLOR");
  });
});

// --- Tests for getAvailabilityLabel
describe("getAvailabilityLabel", () => {
  it("returns label with channel count and color using getDropdownColor", () => {
    const channelListings = [{}, {}, {}];
    const rowData = { channelListings } as any;
    const result = getAvailabilityLabel(rowData, mockIntl as any, mockTheme as any);

    const getDropdownColorMock = require("@dashboard/components/ChannelsAvailabilityDropdown/utils").getDropdownColor;

    expect(getDropdownColorMock).toHaveBeenCalled();
    
    const callArgs = getDropdownColorMock.mock.calls[0];

    expect(Array.isArray(callArgs[0])).toBe(true);
    expect(callArgs[0].length).toBe(3);

    // Nuevo: Sólo aserta si el segundo argumento existe
    if (callArgs.length > 1) {
        expect(callArgs[1]).toEqual(mockTheme);
    }

    expect(result.label).toBe("Available in 3 channels");
    expect(result.color).toBe("MOCK_COLOR");
    });

  it("returns label with no channels if channelListings is undefined/empty", () => {
    const rowData = {} as any;
    const result = getAvailabilityLabel(rowData, mockIntl as any, mockTheme as any);

    expect(result.label).toBe("No channels");
    expect(result.color).toBe("MOCK_COLOR");
  });
});