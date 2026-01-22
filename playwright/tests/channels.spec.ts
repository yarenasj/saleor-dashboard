import { ChannelsPage } from "@pages/channelsPage";
import { expect } from "@playwright/test";

import { test } from "utils/testWithPermission";

test.use({ permissionName: "admin" });

let channelsPage: ChannelsPage;

test.beforeEach(({ page }) => {
  channelsPage = new ChannelsPage(page);
});

test("TC: SALEOR_CHANNELS_1 Crear y eliminar canal #e2e #channels", async () => {
  const uniqueSuffix = Date.now();
  const channelName = `E2E Channel ${uniqueSuffix}`;
  const slug = `e2e-channel-${uniqueSuffix}`;

  await channelsPage.gotoChannelsListView();
  await channelsPage.waitForDOMToFullyLoad();

  await channelsPage.clickCreateNewChannelButton();

  await channelsPage.typeChannelName(channelName);
  await channelsPage.typeChannelSlug(slug);

  // Use a common currency code and country that are expected to exist in the shop
  await channelsPage.selectCurrency("USD");
  await channelsPage.selectDefaultCountry("Poland");

  await channelsPage.clickSaveButton();
  await channelsPage.expectSuccessBanner();

  // Verify the channel appears in the list
  await channelsPage.gotoChannelsListView();
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.expectChannelVisibleInList(channelName);

  // Delete the created channel
  await channelsPage.openDeleteDialogForChannel(channelName);
  await channelsPage.deleteDialog.clickDeleteButton();

  await channelsPage.gotoChannelsListView();
  await channelsPage.waitForDOMToFullyLoad();

  // Ensure the channel is no longer visible in the list
  await channelsPage.expectChannelNotVisibleInList(channelName);

  // Sanity check: no row in the table should contain the deleted channel name
  const rowsText = await channelsPage.page.getByTestId("channel-row").allTextContents();
  expect(rowsText.some(text => text.includes(channelName))).toBeFalsy();
});

test("TC: SALEOR_CHANNELS_2 Editar canal #e2e #channels", async () => {
  const uniqueSuffix = Date.now();
  const channelName = `E2E Channel ${uniqueSuffix}`;
  const slug = `e2e-channel-${uniqueSuffix}`;

  const updatedName = `${channelName} - Updated`;
  const updatedSlug = `${slug}-updated`;

  await channelsPage.gotoChannelsListView();
  await channelsPage.waitForDOMToFullyLoad();

  await channelsPage.clickCreateNewChannelButton();
  await channelsPage.typeChannelName(channelName);
  await channelsPage.typeChannelSlug(slug);
  await channelsPage.selectCurrency("USD");
  await channelsPage.selectDefaultCountry("Poland");
  await channelsPage.clickSaveButton();
  await channelsPage.expectSuccessBanner();

  // Open details and edit
  await channelsPage.gotoChannelsListView();
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.openChannelDetailsFromList(channelName);

  await channelsPage.typeChannelName(updatedName);
  await channelsPage.typeChannelSlug(updatedSlug);
  await channelsPage.clickSaveButton();
  await channelsPage.expectSuccessBanner();

  // Verify updated name in list
  await channelsPage.gotoChannelsListView();
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.expectChannelVisibleInList(updatedName);

  // Cleanup: delete updated channel
  await channelsPage.openDeleteDialogForChannel(updatedName);
  await channelsPage.deleteDialog.clickDeleteButton();
});

test("TC: SALEOR_CHANNELS_3 Cambiar estado del canal #e2e #channels", async () => {
  const uniqueSuffix = Date.now();
  const channelName = `E2E Channel ${uniqueSuffix}`;
  const slug = `e2e-channel-${uniqueSuffix}`;

  await channelsPage.gotoChannelsListView();
  await channelsPage.waitForDOMToFullyLoad();

  await channelsPage.clickCreateNewChannelButton();
  await channelsPage.typeChannelName(channelName);
  await channelsPage.typeChannelSlug(slug);
  await channelsPage.selectCurrency("USD");
  await channelsPage.selectDefaultCountry("Poland");
  await channelsPage.clickSaveButton();
  await channelsPage.expectSuccessBanner();

  // Open details to toggle status
  await channelsPage.gotoChannelsListView();
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.openChannelDetailsFromList(channelName);

  // Toggle status twice to ensure the action works without errors
  await channelsPage.toggleChannelStatus();
  await channelsPage.toggleChannelStatus();

  // Cleanup: delete channel
  await channelsPage.gotoChannelsListView();
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.openDeleteDialogForChannel(channelName);
  await channelsPage.deleteDialog.clickDeleteButton();
});
