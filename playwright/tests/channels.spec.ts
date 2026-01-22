import { ChannelsPage } from "@pages/channelsPage";
import { test } from "utils/testWithPermission";

test.use({ permissionName: "admin" });

let channelsPage: ChannelsPage;

test.beforeEach(({ page }) => {
  channelsPage = new ChannelsPage(page);
});

test("TC: SALEOR_CHANNELS_1 Crear canal básico #e2e #channels", async () => {
  await channelsPage.gotoChannelListView();
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.clickAddChannelButton();
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.typeChannelName("E2E Test Channel");
  await channelsPage.typeSlugName("e2e-test-channel");
  await channelsPage.selectCurrency("USD");
  await channelsPage.selectCountry("United States");
  await channelsPage.typeDeleteExpiredOrderDays("30");
  await channelsPage.clickSaveButton();
  await channelsPage.expectSuccessBanner();
});

test("TC: SALEOR_CHANNELS_2 Editar nombre del canal #e2e #channels", async ({ page }) => {
  // Primero crear un canal para editar
  await channelsPage.gotoChannelListView();
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.clickAddChannelButton();
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.typeChannelName("Channel To Edit");
  await channelsPage.typeSlugName("channel-to-edit");
  await channelsPage.selectCurrency("EUR");
  await channelsPage.selectCountry("Poland");
  await channelsPage.typeDeleteExpiredOrderDays("15");
  await channelsPage.clickSaveButton();
  await channelsPage.expectSuccessBanner();

  // Ahora editar el canal
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.typeChannelName("Updated Channel Name");
  await channelsPage.clickSaveButton();
  await channelsPage.expectSuccessBanner();
});

test("TC: SALEOR_CHANNELS_3 Eliminar canal #e2e #channels", async ({ page }) => {
  // Primero crear un canal para eliminar
  await channelsPage.gotoChannelListView();
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.clickAddChannelButton();
  await channelsPage.waitForDOMToFullyLoad();
  await channelsPage.typeChannelName("Channel To Delete");
  await channelsPage.typeSlugName("channel-to-delete");
  await channelsPage.selectCurrency("GBP");
  await channelsPage.selectCountry("United Kingdom");
  await channelsPage.typeDeleteExpiredOrderDays("20");
  await channelsPage.clickSaveButton();
  await channelsPage.expectSuccessBanner();

  // Volver a la lista y eliminar el canal
  await channelsPage.gotoChannelListView();
  await channelsPage.waitForDOMToFullyLoad();
  
  // Encontrar y hacer click en el botón de eliminar para el canal que acabamos de crear
  const channelName = await channelsPage.getChannelNameFromList(0);
  
  if (channelName?.includes("Channel To Delete")) {
    await channelsPage.clickDeleteChannelButton();
    await channelsPage.waitForDOMToFullyLoad();
    
    // Confirmar eliminación en el diálogo
    await channelsPage.clickSubmitButton();
    await channelsPage.expectSuccessBanner();
  }
});
