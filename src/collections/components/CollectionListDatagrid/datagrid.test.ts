/* eslint-disable @typescript-eslint/no-require-imports */
import { CollectionListUrlSortField } from "@dashboard/collections/urls";
import { getStatusColor } from "@dashboard/misc";
import { GridCellKind } from "@glideapps/glide-data-grid";

import {
  collectionListStaticColumnsAdapter,
  createGetCellContent,
  getAvailabilityLabel,
  getAvailabilityLabelWhenSelectedChannel,
} from "./datagrid";

// Mock dependencies
jest.mock("@dashboard/misc", () => ({
  getStatusColor: jest.fn(),
}));

jest.mock("@dashboard/utils/columns/getColumnSortDirectionIcon", () => ({
  getColumnSortDirectionIcon: jest.fn((sort, columnId) => {
    if (sort.sort === columnId) {
      return sort.asc ? "ascending" : "descending";
    }

    return undefined;
  }),
}));

jest.mock("@dashboard/components/ChannelsAvailabilityDropdown/utils", () => ({
  getChannelAvailabilityColor: jest.fn(),
  getChannelAvailabilityLabel: jest.fn(),
  getDropdownColor: jest.fn(),
}));

const mockIntl = {
  formatMessage: jest.fn(({ id, defaultMessage }, values) => {
    if (values?.channelCount) {
      return `${values.channelCount} channels`;
    }

    return defaultMessage || id;
  }),
};

const mockTheme = {
  palette: {
    primary: { main: "#000" },
  },
} as any;

describe("datagrid", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getStatusColor as jest.Mock).mockReturnValue({ base: "#000000" });
  });

  describe("collectionListStaticColumnsAdapter", () => {
    it("should return columns with correct structure", () => {
      // Arrange
      const sort = {
        sort: CollectionListUrlSortField.name,
        asc: true,
      };

      // Act
      const columns = collectionListStaticColumnsAdapter(mockIntl as any, sort);

      // Assert
      expect(columns).toHaveLength(3);
      expect(columns[0]).toHaveProperty("id", "name");
      expect(columns[0]).toHaveProperty("title");
      expect(columns[0]).toHaveProperty("width", 350);
      expect(columns[0]).toHaveProperty("icon");
    });

    it("should include name column with correct width", () => {
      // Arrange
      const sort = {
        sort: CollectionListUrlSortField.name,
        asc: true,
      };

      // Act
      const columns = collectionListStaticColumnsAdapter(mockIntl as any, sort);
      const nameColumn = columns.find(col => col.id === "name");

      // Assert
      expect(nameColumn).toBeDefined();
      expect(nameColumn?.width).toBe(350);
      expect(nameColumn?.icon).toBe("ascending");
    });

    it("should include productCount column with correct width", () => {
      // Arrange
      const sort = {
        sort: CollectionListUrlSortField.productCount,
        asc: false,
      };

      // Act
      const columns = collectionListStaticColumnsAdapter(mockIntl as any, sort);
      const productCountColumn = columns.find(col => col.id === "productCount");

      // Assert
      expect(productCountColumn).toBeDefined();
      expect(productCountColumn?.width).toBe(200);
      expect(productCountColumn?.icon).toBe("descending");
    });

    it("should include availability column with correct width", () => {
      // Arrange
      const sort = {
        sort: CollectionListUrlSortField.name,
        asc: true,
      };

      // Act
      const columns = collectionListStaticColumnsAdapter(mockIntl as any, sort);
      const availabilityColumn = columns.find(col => col.id === "availability");

      // Assert
      expect(availabilityColumn).toBeDefined();
      expect(availabilityColumn?.width).toBe(200);
    });

    it("should add sort icon based on sort configuration", () => {
      // Arrange
      const sort = {
        sort: CollectionListUrlSortField.name,
        asc: true,
      };

      // Act
      const columns = collectionListStaticColumnsAdapter(mockIntl as any, sort);
      const nameColumn = columns.find(col => col.id === "name");

      // Assert
      expect(nameColumn?.icon).toBe("ascending");
    });

    it("should handle descending sort", () => {
      // Arrange
      const sort = {
        sort: CollectionListUrlSortField.name,
        asc: false,
      };

      // Act
      const columns = collectionListStaticColumnsAdapter(mockIntl as any, sort);
      const nameColumn = columns.find(col => col.id === "name");

      // Assert
      expect(nameColumn?.icon).toBe("descending");
    });

    it("should not add icon to columns not being sorted", () => {
      // Arrange
      const sort = {
        sort: CollectionListUrlSortField.name,
        asc: true,
      };

      // Act
      const columns = collectionListStaticColumnsAdapter(mockIntl as any, sort);
      const productCountColumn = columns.find(col => col.id === "productCount");

      // Assert
      expect(productCountColumn?.icon).toBeUndefined();
    });
  });

  describe("createGetCellContent", () => {
    const mockCollections = [
      {
        id: "collection-1",
        name: "Summer Collection",
        products: { totalCount: 10 },
        channelListings: [
          {
            channel: { id: "channel-1", name: "Channel 1" },
            isPublished: true,
          },
          {
            channel: { id: "channel-2", name: "Channel 2" },
            isPublished: false,
          },
        ],
      },
      {
        id: "collection-2",
        name: "Winter Collection",
        products: { totalCount: 5 },
        channelListings: [],
      },
    ];

    const mockColumns = [
      { id: "name", title: "Name", width: 350 },
      { id: "productCount", title: "Products", width: 200 },
      { id: "availability", title: "Availability", width: 200 },
    ];

    it("should return name cell content", () => {
      // Arrange
      const getCellContent = createGetCellContent({
        collections: mockCollections as any,
        columns: mockColumns,
        intl: mockIntl as any,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      // Act
      const cell = getCellContent([0, 0]);

      // Assert
      expect(cell.kind).toBe(GridCellKind.Text);

      if (cell.kind === GridCellKind.Text) {
        expect(cell.data).toBe("Summer Collection");
        expect(cell.displayData).toBe("Summer Collection");
      }
    });

    it("should return product count cell content", () => {
      // Arrange
      const getCellContent = createGetCellContent({
        collections: mockCollections as any,
        columns: mockColumns,
        intl: mockIntl as any,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      // Act
      const cell = getCellContent([1, 0]);

      // Assert
      expect(cell.kind).toBe(GridCellKind.Text);

      if (cell.kind === GridCellKind.Text) {
        expect(cell.data).toBe("10");
      }
    });

    it("should return availability cell with channel listing", () => {
        // Arrange
        const {
            getChannelAvailabilityLabel,
            getChannelAvailabilityColor,
        } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

        getChannelAvailabilityLabel.mockReturnValue({ defaultMessage: "Published" });
        getChannelAvailabilityColor.mockReturnValue("success");

        const getCellContent = createGetCellContent({
            collections: mockCollections as any,
            columns: mockColumns,
            intl: mockIntl as any,
            selectedChannelId: "channel-1",
            currentTheme: mockTheme,
        });

        // Act
        const cell = getCellContent([2, 0]);

        // Assert
        expect(cell.kind).toBe(GridCellKind.Custom);

        if (cell.kind === GridCellKind.Custom) {
            const customCell = cell as any;

            expect(customCell.data.tags).toHaveLength(1);
            expect(customCell.data.tags[0]).toBe("Published");
        }
    });

    it("should return availability cell without specific channel", () => {
        // Arrange
        const { getDropdownColor } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

        getDropdownColor.mockReturnValue("warning");

        const getCellContent = createGetCellContent({
            collections: mockCollections as any,
            columns: mockColumns,
            intl: mockIntl as any,
            selectedChannelId: "non-existent-channel",
            currentTheme: mockTheme,
        });

        // Act
        const cell = getCellContent([2, 0]);

        // Assert
        expect(cell.kind).toBe(GridCellKind.Custom);

        if (cell.kind === GridCellKind.Custom) {
            const customCell = cell as any;

            expect(customCell.data.tags).toHaveLength(1);
            expect(customCell.data.tags[0]).toBe("2 channels");
        }
    });

    it("should handle collection with no products", () => {
      // Arrange
      const collectionsWithNoProducts = [
        {
          id: "collection-1",
          name: "Empty Collection",
          products: null,
          channelListings: [],
        },
      ];

      const getCellContent = createGetCellContent({
        collections: collectionsWithNoProducts as any,
        columns: mockColumns,
        intl: mockIntl as any,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      // Act
      const cell = getCellContent([1, 0]);

      // Assert
      expect(cell.kind).toBe(GridCellKind.Text);

      if (cell.kind === GridCellKind.Text) {
        expect(cell.data).toBe("");
      }
    });

    it("should handle collection with no channel listings", () => {
      // Arrange
      const getCellContent = createGetCellContent({
        collections: mockCollections as any,
        columns: mockColumns,
        intl: mockIntl as any,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      // Act
      const cell = getCellContent([2, 1]);

      // Assert
      expect(cell.kind).toBe(GridCellKind.Custom);
      expect(mockIntl.formatMessage).toHaveBeenCalled();
    });

    it("should return empty cell for invalid column", () => {
      // Arrange
      const getCellContent = createGetCellContent({
        collections: mockCollections as any,
        columns: mockColumns,
        intl: mockIntl as any,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      // Act
      const cell = getCellContent([10, 0]); // Invalid column index

      // Assert
      expect(cell.kind).toBe(GridCellKind.Text);

      if (cell.kind === GridCellKind.Text) {
        expect(cell.data).toBe("");
      }
    });

    it("should return empty cell for invalid row", () => {
      // Arrange
      const getCellContent = createGetCellContent({
        collections: mockCollections as any,
        columns: mockColumns,
        intl: mockIntl as any,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      // Act
      const cell = getCellContent([0, 10]); // Invalid row index

      // Assert
      expect(cell.kind).toBe(GridCellKind.Text);

      if (cell.kind === GridCellKind.Text) {
        expect(cell.data).toBe("");
      }
    });

    it("should return empty cell for unknown column id", () => {
      // Arrange
      const columnsWithUnknown = [
        ...mockColumns,
        { id: "unknown", title: "Unknown", width: 100 },
      ];

      const getCellContent = createGetCellContent({
        collections: mockCollections as any,
        columns: columnsWithUnknown,
        intl: mockIntl as any,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      // Act
      const cell = getCellContent([3, 0]);

      // Assert
      expect(cell.kind).toBe(GridCellKind.Text);

      if (cell.kind === GridCellKind.Text) {
        expect(cell.data).toBe("");
      }
    });

    it("should handle multiple collections", () => {
      // Arrange
      const getCellContent = createGetCellContent({
        collections: mockCollections as any,
        columns: mockColumns,
        intl: mockIntl as any,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      // Act
      const cell1 = getCellContent([0, 0]);
      const cell2 = getCellContent([0, 1]);

      // Assert
      expect(cell1.kind).toBe(GridCellKind.Text);
      expect(cell2.kind).toBe(GridCellKind.Text);

      if (cell1.kind === GridCellKind.Text && cell2.kind === GridCellKind.Text) {
        expect(cell1.data).toBe("Summer Collection");
        expect(cell2.data).toBe("Winter Collection");
      }
    });

    it("should handle product count with zero", () => {
      // Arrange
      const collectionsWithZeroProducts = [
        {
          id: "collection-1",
          name: "Empty Collection",
          products: { totalCount: 0 },
          channelListings: [],
        },
      ];

      const getCellContent = createGetCellContent({
        collections: collectionsWithZeroProducts as any,
        columns: mockColumns,
        intl: mockIntl as any,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      // Act
      const cell = getCellContent([1, 0]);

      // Assert
      expect(cell.kind).toBe(GridCellKind.Text);

      if (cell.kind === GridCellKind.Text) {
        expect(cell.data).toBe("0");
      }
    });

    it("should handle product count with undefined totalCount", () => {
      // Arrange
      const collectionsWithUndefinedCount = [
        {
          id: "collection-1",
          name: "Collection",
          products: { totalCount: undefined },
          channelListings: [],
        },
      ];

      const getCellContent = createGetCellContent({
        collections: collectionsWithUndefinedCount as any,
        columns: mockColumns,
        intl: mockIntl as any,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      // Act
      const cell = getCellContent([1, 0]);

      // Assert
      expect(cell.kind).toBe(GridCellKind.Text);

      if (cell.kind === GridCellKind.Text) {
        expect(cell.data).toBe("");
      }
    });
  });

  describe("getAvailabilityLabelWhenSelectedChannel", () => {
    it("should return label and color for published channel", () => {
      // Arrange
      const {
        getChannelAvailabilityLabel,
        getChannelAvailabilityColor,
      } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

      const channel = {
        channel: { id: "channel-1", name: "Channel 1" },
        isPublished: true,
      };

      getChannelAvailabilityLabel.mockReturnValue({ defaultMessage: "Published" });
      getChannelAvailabilityColor.mockReturnValue("success");
      (getStatusColor as jest.Mock).mockReturnValue({ base: "#00FF00" });

      // Act
      const result = getAvailabilityLabelWhenSelectedChannel(
        channel as any,
        mockIntl as any,
        mockTheme,
      );

      // Assert
      expect(result.label).toBe("Published");
      expect(result.color).toBe("#00FF00");
      expect(getChannelAvailabilityLabel).toHaveBeenCalledWith(channel);
      expect(getChannelAvailabilityColor).toHaveBeenCalledWith(channel);
    });

    it("should return label and color for unpublished channel", () => {
      // Arrange
      const {
        getChannelAvailabilityLabel,
        getChannelAvailabilityColor,
      } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

      const channel = {
        channel: { id: "channel-1", name: "Channel 1" },
        isPublished: false,
      };

      getChannelAvailabilityLabel.mockReturnValue({ defaultMessage: "Unpublished" });
      getChannelAvailabilityColor.mockReturnValue("error");
      (getStatusColor as jest.Mock).mockReturnValue({ base: "#FF0000" });

      // Act
      const result = getAvailabilityLabelWhenSelectedChannel(
        channel as any,
        mockIntl as any,
        mockTheme,
      );

      // Assert
      expect(result.label).toBe("Unpublished");
      expect(result.color).toBe("#FF0000");
    });

    it("should call getStatusColor with correct parameters", () => {
      // Arrange
      const {
        getChannelAvailabilityLabel,
        getChannelAvailabilityColor,
      } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

      const channel = {
        channel: { id: "channel-1", name: "Channel 1" },
        isPublished: true,
      };

      getChannelAvailabilityLabel.mockReturnValue({ defaultMessage: "Published" });
      getChannelAvailabilityColor.mockReturnValue("success");
      (getStatusColor as jest.Mock).mockReturnValue({ base: "#00FF00" });

      // Act
      getAvailabilityLabelWhenSelectedChannel(channel as any, mockIntl as any, mockTheme);

      // Assert
      expect(getStatusColor).toHaveBeenCalledWith({
        status: "success",
        currentTheme: mockTheme,
      });
    });

    it("should format message using intl", () => {
      // Arrange
      const {
        getChannelAvailabilityLabel,
        getChannelAvailabilityColor,
      } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

      const channel = {
        channel: { id: "channel-1", name: "Channel 1" },
        isPublished: true,
      };

      getChannelAvailabilityLabel.mockReturnValue({ defaultMessage: "Published" });
      getChannelAvailabilityColor.mockReturnValue("success");
      (getStatusColor as jest.Mock).mockReturnValue({ base: "#00FF00" });

      // Act
      getAvailabilityLabelWhenSelectedChannel(channel as any, mockIntl as any, mockTheme);

      // Assert
      expect(mockIntl.formatMessage).toHaveBeenCalledWith({ defaultMessage: "Published" });
    });
  });

  describe("getAvailabilityLabel", () => {
    it("should return label with channel count when channels exist", () => {
      // Arrange
      const { getDropdownColor } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

      const rowData = {
        id: "collection-1",
        name: "Collection",
        channelListings: [
          { channel: { id: "channel-1" }, isPublished: true },
          { channel: { id: "channel-2" }, isPublished: true },
        ],
      };

      getDropdownColor.mockReturnValue("success");
      (getStatusColor as jest.Mock).mockReturnValue({ base: "#00FF00" });

      // Act
      const result = getAvailabilityLabel(rowData as any, mockIntl as any, mockTheme);

      // Assert
      expect(result.label).toBe("2 channels");
      expect(mockIntl.formatMessage).toHaveBeenCalledWith(expect.anything(), { channelCount: 2 });
    });

    it("should return no channels label when no channels exist", () => {
        // Arrange
        const { getDropdownColor } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

        const rowData = {
            id: "collection-1",
            name: "Collection",
            channelListings: [],
        };

        getDropdownColor.mockReturnValue("error");
        (getStatusColor as jest.Mock).mockReturnValue({ base: "#FF0000" });

        // Act
        const result = getAvailabilityLabel(rowData as any, mockIntl as any, mockTheme);

        // Assert
        expect(result.label).toBe("No channels");
        expect(result.color).toBe("#FF0000");
    });

    it("should call getDropdownColor with channel listings", () => {
      // Arrange
      const { getDropdownColor } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

      const channelListings = [
        { channel: { id: "channel-1" }, isPublished: true },
        { channel: { id: "channel-2" }, isPublished: false },
      ];

      const rowData = {
        id: "collection-1",
        name: "Collection",
        channelListings,
      };

      getDropdownColor.mockReturnValue("warning");
      (getStatusColor as jest.Mock).mockReturnValue({ base: "#FFA500" });

      // Act
      getAvailabilityLabel(rowData as any, mockIntl as any, mockTheme);

      // Assert
      expect(getDropdownColor).toHaveBeenCalledWith(channelListings);
    });

    it("should handle undefined channelListings", () => {
        // Arrange
        const { getDropdownColor } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

        const rowData = {
            id: "collection-1",
            name: "Collection",
            channelListings: undefined,
        };

        getDropdownColor.mockReturnValue("error");
        (getStatusColor as jest.Mock).mockReturnValue({ base: "#FF0000" });

        // Act
        const result = getAvailabilityLabel(rowData as any, mockIntl as any, mockTheme);

        // Assert
        expect(getDropdownColor).toHaveBeenCalledWith([]);
        expect(result.label).toBe("No channels");
    });

    it("should call getStatusColor with dropdown color", () => {
      // Arrange
      const { getDropdownColor } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

      const rowData = {
        id: "collection-1",
        name: "Collection",
        channelListings: [{ channel: { id: "channel-1" }, isPublished: true }],
      };

      getDropdownColor.mockReturnValue("success");
      (getStatusColor as jest.Mock).mockReturnValue({ base: "#00FF00" });

      // Act
      getAvailabilityLabel(rowData as any, mockIntl as any, mockTheme);

      // Assert
      expect(getStatusColor).toHaveBeenCalledWith({
        status: "success",
        currentTheme: mockTheme,
      });
    });

    it("should handle single channel listing", () => {
      // Arrange
      const { getDropdownColor } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

      const rowData = {
        id: "collection-1",
        name: "Collection",
        channelListings: [{ channel: { id: "channel-1" }, isPublished: true }],
      };

      getDropdownColor.mockReturnValue("success");
      (getStatusColor as jest.Mock).mockReturnValue({ base: "#00FF00" });

      // Act
      const result = getAvailabilityLabel(rowData as any, mockIntl as any, mockTheme);

      // Assert
      expect(result.label).toBe("1 channels");
      expect(mockIntl.formatMessage).toHaveBeenCalledWith(expect.anything(), { channelCount: 1 });
    });

    it("should handle many channel listings", () => {
      // Arrange
      const { getDropdownColor } = require("@dashboard/components/ChannelsAvailabilityDropdown/utils");

      const rowData = {
        id: "collection-1",
        name: "Collection",
        channelListings: [
          { channel: { id: "channel-1" }, isPublished: true },
          { channel: { id: "channel-2" }, isPublished: true },
          { channel: { id: "channel-3" }, isPublished: false },
          { channel: { id: "channel-4" }, isPublished: true },
          { channel: { id: "channel-5" }, isPublished: false },
        ],
      };

      getDropdownColor.mockReturnValue("warning");
      (getStatusColor as jest.Mock).mockReturnValue({ base: "#FFA500" });

      // Act
      const result = getAvailabilityLabel(rowData as any, mockIntl as any, mockTheme);

      // Assert
      expect(result.label).toBe("5 channels");
      expect(mockIntl.formatMessage).toHaveBeenCalledWith(expect.anything(), { channelCount: 5 });
    });
  });
});