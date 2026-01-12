import { CollectionListUrlSortField } from "@dashboard/collections/urls";
import { Sort } from "@dashboard/types";
import { IntlShape } from "react-intl";

import {
  collectionListStaticColumnsAdapter,
  createGetCellContent,
  getAvailabilityLabel,
  getAvailabilityLabelWhenSelectedChannel,
} from "./datagrid";

const mockIntl = {
  formatMessage: jest.fn((msg) => msg.defaultMessage || msg.id),
} as unknown as IntlShape;

const mockTheme = {
  colors: {
    background: { default1: "#fff" },
  },
} as any;

describe("collections/components/CollectionListDatagrid/datagrid", () => {
  describe("collectionListStaticColumnsAdapter", () => {
    it("should return columns with correct structure", () => {
      const sort: Sort<CollectionListUrlSortField> = {
        sort: CollectionListUrlSortField.name,
        asc: true,
      };

      const columns = collectionListStaticColumnsAdapter(mockIntl, sort);

      expect(columns).toHaveLength(3);
      expect(columns[0].id).toBe("name");
      expect(columns[1].id).toBe("productCount");
      expect(columns[2].id).toBe("availability");
    });

    it("should include sort icons", () => {
      const sort: Sort<CollectionListUrlSortField> = {
        sort: CollectionListUrlSortField.name,
        asc: true,
      };

      const columns = collectionListStaticColumnsAdapter(mockIntl, sort);

      expect(columns[0]).toHaveProperty("icon");
    });

    it("should set correct widths", () => {
      const sort: Sort<CollectionListUrlSortField> = {
        sort: CollectionListUrlSortField.name,
        asc: false,
      };

      const columns = collectionListStaticColumnsAdapter(mockIntl, sort);

      expect(columns[0].width).toBe(350);
      expect(columns[1].width).toBe(200);
      expect(columns[2].width).toBe(200);
    });
  });

  describe("createGetCellContent", () => {
    it("should return cell content for name column", () => {
      const collections = [
        { id: "1", name: "Collection 1", products: { totalCount: 5 }, channelListings: [] },
      ];
      const columns = [{ id: "name" }];

      const getCellContent = createGetCellContent({
        collections: collections as any,
        columns: columns as any,
        intl: mockIntl,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      const cell = getCellContent([0, 0]);

      expect(cell).toHaveProperty("data", "Collection 1");
    });

    it("should return cell content for productCount column", () => {
      const collections = [
        { id: "1", name: "Collection 1", products: { totalCount: 10 }, channelListings: [] },
      ];
      const columns = [{ id: "productCount" }];

      const getCellContent = createGetCellContent({
        collections: collections as any,
        columns: columns as any,
        intl: mockIntl,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      const cell = getCellContent([0, 0]);

      expect(cell).toHaveProperty("data", "10");
    });

    it("should return empty cell for invalid column", () => {
      const collections = [
        { id: "1", name: "Collection 1", products: { totalCount: 5 }, channelListings: [] },
      ];
      const columns = [{ id: "invalid" }];

      const getCellContent = createGetCellContent({
        collections: collections as any,
        columns: columns as any,
        intl: mockIntl,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      const cell = getCellContent([0, 0]);

      expect(cell).toHaveProperty("data", "");
    });

    it("should handle missing row data", () => {
      const collections: any[] = [];
      const columns = [{ id: "name" }];

      const getCellContent = createGetCellContent({
        collections,
        columns: columns as any,
        intl: mockIntl,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      const cell = getCellContent([0, 0]);

      expect(cell).toHaveProperty("data", "");
    });

    it("should handle availability column with channel", () => {
      const collections = [
        {
          id: "1",
          name: "Collection 1",
          products: { totalCount: 5 },
          channelListings: [
            {
              channel: { id: "channel-1", name: "Channel 1" },
              isPublished: true,
            },
          ],
        },
      ];
      const columns = [{ id: "availability" }];

      const getCellContent = createGetCellContent({
        collections: collections as any,
        columns: columns as any,
        intl: mockIntl,
        selectedChannelId: "channel-1",
        currentTheme: mockTheme,
      });

      const cell = getCellContent([0, 0]);

      expect(cell).toHaveProperty("kind", "custom");
    });
  });

  describe("getAvailabilityLabelWhenSelectedChannel", () => {
    it("should return label and color for published channel", () => {
      const channel = {
        channel: { id: "1", name: "Channel 1" },
        isPublished: true,
      } as any;

      const result = getAvailabilityLabelWhenSelectedChannel(channel, mockIntl, mockTheme);

      expect(result).toHaveProperty("label");
      expect(result).toHaveProperty("color");
    });

    it("should return label and color for unpublished channel", () => {
      const channel = {
        channel: { id: "1", name: "Channel 1" },
        isPublished: false,
      } as any;

      const result = getAvailabilityLabelWhenSelectedChannel(channel, mockIntl, mockTheme);

      expect(result).toHaveProperty("label");
      expect(result).toHaveProperty("color");
    });
  });

  describe("getAvailabilityLabel", () => {
    it("should return label for collection with channels", () => {
      const rowData = {
        id: "1",
        name: "Collection",
        channelListings: [
          { channel: { id: "1" }, isPublished: true },
          { channel: { id: "2" }, isPublished: false },
        ],
      } as any;

      const result = getAvailabilityLabel(rowData, mockIntl, mockTheme);

      expect(result).toHaveProperty("label");
      expect(result).toHaveProperty("color");
    });

    it("should return no channels label when empty", () => {
      const rowData = {
        id: "1",
        name: "Collection",
        channelListings: [],
      } as any;

      const result = getAvailabilityLabel(rowData, mockIntl, mockTheme);

      expect(result).toHaveProperty("label");
      expect(result).toHaveProperty("color");
    });

    it("should handle undefined channelListings", () => {
      const rowData = {
        id: "1",
        name: "Collection",
      } as any;

      const result = getAvailabilityLabel(rowData, mockIntl, mockTheme);

      expect(result).toHaveProperty("label");
      expect(result).toHaveProperty("color");
    });
  });
});
