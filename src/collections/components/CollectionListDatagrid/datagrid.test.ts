import {
  getChannelAvailabilityColor,
  getChannelAvailabilityLabel,
  getDropdownColor,
} from "@dashboard/components/ChannelsAvailabilityDropdown/utils";
import { readonlyTextCell, tagsCell } from "@dashboard/components/Datagrid/customCells/cells";
import { getStatusColor } from "@dashboard/misc";
import { getColumnSortDirectionIcon } from "@dashboard/utils/columns/getColumnSortDirectionIcon";

import { collectionListStaticColumnsAdapter, createGetCellContent, getAvailabilityLabel,getAvailabilityLabelWhenSelectedChannel } from "./datagrid";

jest.mock("@dashboard/utils/columns/getColumnSortDirectionIcon", () => ({
  getColumnSortDirectionIcon: jest.fn(() => "sort-icon"),
}));

jest.mock("@dashboard/components/Datagrid/customCells/cells", () => ({
  readonlyTextCell: jest.fn((value: string) => ({ type: "readonly", value })),
  tagsCell: jest.fn((tags, labels, config) => ({ type: "tags", tags, labels, config })),
}));

jest.mock("@dashboard/misc", () => ({
  getStatusColor: jest.fn(() => ({ base: "status-color" })),
}));

jest.mock("@dashboard/components/ChannelsAvailabilityDropdown/utils", () => ({
  getChannelAvailabilityColor: jest.fn(() => "availability-status"),
  getChannelAvailabilityLabel: jest.fn(() => ({ id: "availability-label" })),
  getDropdownColor: jest.fn(() => "dropdown-status"),
}));

const mockedGetColumnSortDirectionIcon =
  getColumnSortDirectionIcon as jest.MockedFunction<typeof getColumnSortDirectionIcon>;
const mockedReadonlyTextCell = readonlyTextCell as jest.MockedFunction<typeof readonlyTextCell>;
const mockedTagsCell = tagsCell as jest.MockedFunction<typeof tagsCell>;
const mockedGetStatusColor = getStatusColor as jest.MockedFunction<typeof getStatusColor>;
const mockedGetChannelAvailabilityColor =
  getChannelAvailabilityColor as jest.MockedFunction<typeof getChannelAvailabilityColor>;
const mockedGetChannelAvailabilityLabel =
  getChannelAvailabilityLabel as jest.MockedFunction<typeof getChannelAvailabilityLabel>;
const mockedGetDropdownColor = getDropdownColor as jest.MockedFunction<typeof getDropdownColor>;

describe("collectionListStaticColumnsAdapter", () => {
  it("returns three configured columns with sort icons", () => {
    const intl = { formatMessage: jest.fn(msg => msg) } as any;
    const sort = { sort: "name", asc: true } as any;

    const columns = collectionListStaticColumnsAdapter(intl, sort);

    expect(columns).toHaveLength(3);
    expect(columns.map(c => c.id)).toEqual(["name", "productCount", "availability"]);
    expect(columns.find(c => c.id === "name")?.width).toBe(350);
    expect(columns.find(c => c.id === "productCount")?.width).toBe(200);
    expect(columns.find(c => c.id === "availability")?.width).toBe(200);

    columns.forEach(column => {
      expect(column.icon).toBe("sort-icon");
    });

    expect(mockedGetColumnSortDirectionIcon).toHaveBeenCalledTimes(3);
  });
});

describe("createGetCellContent", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns empty readonly cell when columnId or rowData is missing", () => {
    const intl = { formatMessage: jest.fn() } as any;
    const currentTheme = {} as any;
    const collections = [] as any;
    const columns: any[] = [];

    const getCellContent = createGetCellContent({
      collections,
      columns,
      intl,
      selectedChannelId: "channel-1",
      currentTheme,
    });

    const cell = getCellContent([0, 0]);

    expect(mockedReadonlyTextCell).toHaveBeenCalledWith("");
    expect(cell).toEqual({ type: "readonly", value: "" });
  });

  it("returns name and productCount using readonlyTextCell", () => {
    const intl = { formatMessage: jest.fn() } as any;
    const currentTheme = {} as any;
    const collections = [
      {
        name: "Collection A",
        products: { totalCount: 5 },
        channelListings: [],
      },
    ] as any;
    const columns: any[] = [
      { id: "name" },
      { id: "productCount" },
    ];

    const getCellContent = createGetCellContent({
      collections,
      columns,
      intl,
      selectedChannelId: "channel-1",
      currentTheme,
    });

    const nameCell = getCellContent([0, 0]);
    const countCell = getCellContent([1, 0]);

    expect(nameCell).toEqual({ type: "readonly", value: "Collection A" });
    expect(countCell).toEqual({ type: "readonly", value: "5" });
  });

  it("returns availability tags using channel-specific label when selected channel exists", () => {
    const intl = { formatMessage: jest.fn(message => (message as any).id || "formatted") } as any;
    const currentTheme = {} as any;
    const collections = [
      {
        name: "Collection A",
        products: { totalCount: 5 },
        channelListings: [
          {
            channel: { id: "channel-1" },
          },
        ],
      },
    ] as any;

    const columns: any[] = [{ id: "availability" }];

    const getCellContent = createGetCellContent({
      collections,
      columns,
      intl,
      selectedChannelId: "channel-1",
      currentTheme,
    });

    const cell = getCellContent([0, 0]) as any;

    expect(mockedGetChannelAvailabilityColor).toHaveBeenCalled();
    expect(mockedGetChannelAvailabilityLabel).toHaveBeenCalled();
    expect(mockedGetStatusColor).toHaveBeenCalledWith({
      status: "availability-status",
      currentTheme,
    });

    expect(cell.type).toBe("tags");
    expect(cell.tags[0]).toEqual({ tag: "availability-label", color: "status-color" });
  });
});

describe("availability label helpers", () => {
  it("getAvailabilityLabelWhenSelectedChannel uses status color and formatted label", () => {
    const intl = { formatMessage: jest.fn(msg => (msg as any).id || "label") } as any;
    const currentTheme = {} as any;
    const channel = { id: "channel-1" } as any;

    const result = getAvailabilityLabelWhenSelectedChannel(channel, intl, currentTheme);

    expect(mockedGetChannelAvailabilityColor).toHaveBeenCalledWith(channel);
    expect(mockedGetStatusColor).toHaveBeenCalledWith({
      status: "availability-status",
      currentTheme,
    });
    expect(mockedGetChannelAvailabilityLabel).toHaveBeenCalledWith(channel);
    expect(result).toEqual({ label: "availability-label", color: "status-color" });
  });

  it("getAvailabilityLabel computes label and color based on channel listings", () => {
    const intl = { formatMessage: jest.fn(() => "formatted") } as any;
    const currentTheme = {} as any;
    const rowData = {
      channelListings: [{ id: "c1" }],
    } as any;

    const result = getAvailabilityLabel(rowData, intl, currentTheme);

    expect(mockedGetDropdownColor).toHaveBeenCalledWith(rowData.channelListings);
    expect(mockedGetStatusColor).toHaveBeenCalledWith({
      status: "dropdown-status",
      currentTheme,
    });
    expect(result).toEqual({ label: "formatted", color: "status-color" });
  });
});
