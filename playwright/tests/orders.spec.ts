import { OrdersPage } from "@pages/ordersPage";
import { expect } from "@playwright/test";

import { test } from "utils/testWithPermission";

let ordersPage: OrdersPage;

test.use({ permissionName: "admin" });

test.beforeEach(({ page }) => {
  ordersPage = new OrdersPage(page);
});

// TC: SALEOR_ORDERS_1 Crear y eliminar orden borrador #e2e #orders

test("TC: SALEOR_ORDERS_1 Crear y eliminar orden borrador #e2e #orders", async () => {
  await ordersPage.gotoOrdersListView();
  await ordersPage.waitForDOMToFullyLoad();

  await ordersPage.clickCreateOrderButton();
  await ordersPage.selectFirstChannelInCreateOrderDialog();

  // Estamos en la vista de borrador de orden
  // Abrir menú superior y seleccionar "Cancel order"
  await ordersPage.openCancelDraftFromTopMenu();
  await ordersPage.confirmDialog();

  // Verificar banner de éxito y vuelta a la lista de borradores
  await ordersPage.expectSuccessBanner();
  await expect(ordersPage.page).toHaveURL(/.*orders\/drafts.*/);
});

// TC: SALEOR_ORDERS_2 Crear orden desde borrador y marcarla como pagada #e2e #orders

test("TC: SALEOR_ORDERS_2 Crear orden desde borrador y marcarla como pagada #e2e #orders", async () => {
  await ordersPage.gotoOrdersListView();
  await ordersPage.waitForDOMToFullyLoad();

  // Crear borrador de orden vía canal por defecto
  await ordersPage.clickCreateOrderButton();
  await ordersPage.selectFirstChannelInCreateOrderDialog();

  // Agregar al menos una línea de producto mediante el diálogo de productos
  await ordersPage.openAddProductsDialog();
  await ordersPage.addFirstVariantFromAddProductsDialog();
  await ordersPage.expectSuccessBanner();

  // Asignar cliente obligatorio al borrador
  await ordersPage.assignCustomerToDraftOrder();
  // Asignar transportista (método de envío) obligatorio al borrador
  await ordersPage.assignShippingMethodToDraftOrder();

  // Finalizar borrador a orden normal
  await ordersPage.clickSaveButton();
  await ordersPage.expectSuccessBanner();

  // En detalles de orden normal, marcar como pagada
  await ordersPage.clickMarkAsPaid();
  await ordersPage.fillTransactionReference(`E2E Transaction ${Date.now()}`);
  await ordersPage.confirmDialog();
  await ordersPage.expectSuccessBanner();

  // Verificar que el estado de pago quede como "Totalmente Pagado"
  await expect(ordersPage.orderBalanceStatus).toContainText(/Totalmente Pagado/i);
});

test("TC: SALEOR_ORDERS_3 Crear orden, marcarla como pagada y cumplirla #e2e #orders", async () => {
  await ordersPage.gotoOrdersListView();
  await ordersPage.waitForDOMToFullyLoad();

  await ordersPage.clickCreateOrderButton();
  await ordersPage.selectFirstChannelInCreateOrderDialog();

  await ordersPage.openAddProductsDialog();
  await ordersPage.addFirstVariantFromAddProductsDialog();
  await ordersPage.expectSuccessBanner();

  await ordersPage.assignCustomerToDraftOrder();
  await ordersPage.assignShippingMethodToDraftOrder();

  await ordersPage.clickSaveButton();
  await ordersPage.expectSuccessBanner();

  await ordersPage.clickMarkAsPaid();
  await ordersPage.fillTransactionReference(`E2E Transaction ${Date.now()}`);
  await ordersPage.confirmDialog();
  await ordersPage.expectSuccessBanner();

  await ordersPage.clickFulfillButtonOnOrderDetails();
  await ordersPage.selectFirstWarehouseOnFulfillPage();
  await ordersPage.clickFulfillConfirmButton();
  await ordersPage.expectSuccessBanner();

  await expect(ordersPage.page.getByTestId("fulfilled-order-section")).toBeVisible();
});

test("TC: SALEOR_ORDERS_4 Cambiar dirección de envío en orden #e2e #orders", async () => {
  await ordersPage.gotoOrdersListView();
  await ordersPage.waitForDOMToFullyLoad();

  await ordersPage.clickCreateOrderButton();
  await ordersPage.selectFirstChannelInCreateOrderDialog();

  await ordersPage.openAddProductsDialog();
  await ordersPage.addFirstVariantFromAddProductsDialog();
  await ordersPage.expectSuccessBanner();

  await ordersPage.assignCustomerToDraftOrder();
  await ordersPage.assignShippingMethodToDraftOrder();

  await ordersPage.clickSaveButton();
  await ordersPage.expectSuccessBanner();

  await ordersPage.setShippingAddressForDraftOrder();

  const shippingSection = ordersPage.page.getByTestId("shipping-address-section");
  await expect(shippingSection).toContainText("E2E Shipping");
});

test("TC: SALEOR_ORDERS_5 Cambiar dirección de facturación en orden #e2e #orders", async () => {
  await ordersPage.gotoOrdersListView();
  await ordersPage.waitForDOMToFullyLoad();

  await ordersPage.clickCreateOrderButton();
  await ordersPage.selectFirstChannelInCreateOrderDialog();

  await ordersPage.openAddProductsDialog();
  await ordersPage.addFirstVariantFromAddProductsDialog();
  await ordersPage.expectSuccessBanner();

  await ordersPage.assignCustomerToDraftOrder();
  await ordersPage.assignShippingMethodToDraftOrder();

  await ordersPage.clickSaveButton();
  await ordersPage.expectSuccessBanner();

  await ordersPage.setBillingAddressForOrder();

  const billingSection = ordersPage.page.getByTestId("billing-address-section");
  await expect(billingSection).toContainText("E2E Billing");
});

test("TC: SALEOR_ORDERS_6 Agregar nota a la orden #e2e #orders", async () => {
  await ordersPage.gotoOrdersListView();
  await ordersPage.waitForDOMToFullyLoad();

  await ordersPage.clickCreateOrderButton();
  await ordersPage.selectFirstChannelInCreateOrderDialog();

  await ordersPage.openAddProductsDialog();
  await ordersPage.addFirstVariantFromAddProductsDialog();
  await ordersPage.expectSuccessBanner();

  await ordersPage.assignCustomerToDraftOrder();
  await ordersPage.assignShippingMethodToDraftOrder();

  await ordersPage.clickSaveButton();
  await ordersPage.expectSuccessBanner();

  const noteMessage = `E2E Order Note ${Date.now()}`;
  const noteTextarea = ordersPage.page.locator('textarea[name="message"]');
  await noteTextarea.fill(noteMessage);
  await ordersPage.page.getByRole("button", { name: /Send|Enviar/i }).click();

  await expect(ordersPage.page.getByText(noteMessage)).toBeVisible();
});
