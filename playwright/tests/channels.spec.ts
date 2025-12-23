import { CHANNELS } from "@data/e2eTestData";
import { ChannelsPage } from "@pages/channelsPage";
import { expect } from "@playwright/test";
import { test } from "utils/testWithPermission";

test.use({ permissionName: "admin" });

let channelsPage: ChannelsPage;

test.beforeEach(async ({ page }) => {
  channelsPage = new ChannelsPage(page);
});

test("TC: SALEOR_CHANNELS_1 - Crear un canal #e2e #channels", async () => {
  const slugName = new Date().toISOString();
  const name = "E2E Demo Channel - " + slugName;
  await createChannel(name, slugName);
  await channelsPage.assertChannelInList(name);
});

test("TC: SALEOR_CHANNELS_2 - Editar un canal existente #e2e #channels", async () => {
  const slugName = new Date().toISOString();
  await channelsPage.gotoListView();
  await channelsPage.clickChannelRowByName(CHANNELS.e2eChannelDoNotDelete.name);
  await channelsPage.editChannelSlug(slugName);
  await channelsPage.gotoListView();
  await channelsPage.assertChannelInList("e2e-channel-do-not-delete");
});

test("TC: SALEOR_CHANNELS_3 - Eliminar canal #e2e #channels", async () => {
  const slugName = new Date().toISOString();
  await createChannel("E2E Channel Edited", slugName);
  await channelsPage.deleteChannelByName("E2E Channel Edited");
  await expect(channelsPage.channelRows.getByText("E2E Channel Edited")).not.toBeVisible();
});

test("TC: SALEOR_CHANNELS_4 - Activar/Desactivar canal #e2e #channels", async () => {
  await channelsPage.gotoListView();
  await channelsPage.clickChannelRowByName("e2e-channel-do-not-delete");
  await channelsPage.toggleChannelStatus();
  await expect(channelsPage.page.getByText(/Activar|Desactivar/, { exact: false })).toBeVisible();
});

async function createChannel(name: string, slugName: string) {
  await channelsPage.gotoCreateView();
  await channelsPage.fillChannelForm({
    name: name,
    slug: slugName,
    currency: "AFN - Afghanistan",
    country: "Afghanistan",
    allowUnpaid: false,
    autoCompleteCheckouts: true,
    markAsPaid: true,
    transactionStrategy: false,
    deleteExpiredOrder: "10",
  });
  await channelsPage.save();
  await channelsPage.expectSuccessBanner();
  await channelsPage.gotoListView();
}
