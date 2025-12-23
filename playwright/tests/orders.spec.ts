import { ORDERS } from "@data/e2eTestData";
import { OrdersPage } from "@pages/ordersPage";
import { OrderDetailsPage } from "@pages/orderDetailsPage";
import { FulfillmentPage } from "@pages/fulfillmentPage";
import { test } from "utils/testWithPermission";
import { AddressForm } from "@pages/forms/addressFormCustomer";
import { AddressesListPage } from "@pages/addressesListPage";
import { expect } from "@playwright/test";

let ordersPage: OrdersPage;
let orderDetailsPage: OrderDetailsPage;
let fulfillmentPage: FulfillmentPage;
let addressForm: AddressForm;
let addressesListPage: AddressesListPage;

test.use({ permissionName: "admin" });

test.beforeEach(async ({ page }) => {
  ordersPage = new OrdersPage(page);
  orderDetailsPage = new OrderDetailsPage(page);
  fulfillmentPage = new FulfillmentPage(page);
  addressForm = new AddressForm(page);
  addressesListPage = new AddressesListPage(page);
});

// 1. Listar y verificar orden
test("SALEOR_ORDERS_1 - Verificar existencia de orden en listado", async () => {
  await ordersPage.gotoListView();
  await ordersPage.assertOrderInList("1");
});

// 2. Crear un draft order (Channel picker básico)
test("SALEOR_ORDERS_2 - Crear draft order y assert en listado", async () => {
  await ordersPage.gotoListView();
  await ordersPage.addOrderButton.click();
  await ordersPage.orderCreateDialog.completeOrderCreateDialogWithFirstChannel();
  await ordersPage.expectSuccessBanner();
});

// 3. Editar draft order (agrega nota)
test("SALEOR_ORDERS_3 - Editar un draft order: agregar nota", async () => {
  const draftNumber = ORDERS.draftOrdersToBeUpdated.ids[0];
  await ordersPage.goToExistingOrderPage(draftNumber);
  await orderDetailsPage.addNoteTextarea.fill("Nota E2E test");
  await orderDetailsPage.addNoteButton.click();
  await ordersPage.expectSuccessBanner();
});

// 4. Eliminar/cancelar una orden existente
test("SALEOR_ORDERS_4 - Eliminar/cancelar una orden", async () => {
  const orderNumber = await createDraftOrder();
  await ordersPage.goToExistingOrderPage(orderNumber);
  await orderDetailsPage.deleteOrder();
  await ordersPage.expectSuccessBanner();
});

// 5. Bulk delete orders (draft)
test("SALEOR_ORDERS_5 - Bulk delete orders", async () => {
  await createDraftOrder();
  await ordersPage.gotoDraftListView();
  await ordersPage.checkListRowsBasedOnIndexes([0]);
  await ordersPage.clickBulkDeleteButton();
  await ordersPage.deleteDialog.clickDeleteButton();
  await ordersPage.expectSuccessBanner();
});

// 6. Fulfill de una orden (ejemplo: "Bean Juice")
test("SALEOR_ORDERS_6 - Fulfill de una orden", async () => {
  const orderId = await createOrder();
  await ordersPage.goToExistingOrderPage(orderId);
  await ordersPage.clickMarkAsPaidButton();
  await ordersPage.markOrderAsPaidDialog.typeAndSaveOrderReference();
  await ordersPage.expectSuccessBanner();
  await ordersPage.clickFulfillButton();
  await fulfillmentPage.clickFulfillButton();
  await ordersPage.expectSuccessBanner();
});

// 7. Cambiar dirección de envío
test("SALEOR_ORDERS_7 - Cambiar dirección de envío", async () => {
  const orderId = await createOrder();
  await ordersPage.goToExistingOrderPage(orderId);
  await ordersPage.rightSideDetailsPage.clickEditShippingAddressButton();
  await ordersPage.addressDialog.clickNewAddressRadioButton();

  const newAddress = {
    firstName: "TEST NAME",
    lastName: "TEST LAST NAME",
    companyName: "TEST COMPANY NAME",
    phone: "+48225042123",
    addressLine1: "E2E Nueva Calle",
    addressLine2: "E2E Nueva Calle",
    city: "Quito",
    zip: "540001",
    country: "Colombia",
    countryArea: "Norte de Santander",
  };

  await addressForm.completeBasicInfoAddressForm(newAddress);
  await addressForm.typeCompanyName(newAddress.companyName);
  await addressForm.typePhone(newAddress.phone);
  await addressForm.typeAddressLine2(newAddress.addressLine2);
  await addressForm.save();
  await ordersPage.expectSuccessBanner();
  await expect(ordersPage.rightSideDetailsPage.shippingAddressSection).toContainText("TEST");
});

// 8. Cambiar dirección de facturación
test("SALEOR_ORDERS_8 - Cambiar dirección de facturación", async () => {
  const orderId = await createOrder();
  await ordersPage.goToExistingOrderPage(orderId);
  await ordersPage.rightSideDetailsPage.clickEditBillingAddressButton();
  await ordersPage.addressDialog.clickNewAddressRadioButton();

  const newAddress = {
    firstName: "TEST NAME",
    lastName: "TEST LAST NAME",
    companyName: "TEST COMPANY NAME",
    phone: "+48225042123",
    addressLine1: "E2E Nueva Calle",
    addressLine2: "E2E Nueva Calle",
    city: "Quito",
    zip: "540001",
    country: "Colombia",
    countryArea: "Norte de Santander",
  };

  await addressForm.completeBasicInfoAddressForm(newAddress);
  await addressForm.typeCompanyName(newAddress.companyName);
  await addressForm.typePhone(newAddress.phone);
  await addressForm.typeAddressLine2(newAddress.addressLine2);
  await addressForm.save();
  await ordersPage.expectSuccessBanner();
});

// 9. Marcar orden como pagada
test("SALEOR_ORDERS_9 - Marcar orden como pagada", async () => {
  const orderId = await createOrder();
  await ordersPage.goToExistingOrderPage(orderId);
  await ordersPage.clickMarkAsPaidButton();
  await ordersPage.markOrderAsPaidDialog.typeAndSaveOrderReference();
  await ordersPage.expectSuccessBanner({ message: "pagado" });
});

// 10. Agregar nota a la orden
test("SALEOR_ORDERS_10 - Agregar nota (orden real)", async () => {
  const orderNumber = ORDERS.orderToAddTrackingNumberTo.id;
  await ordersPage.goToExistingOrderPage(orderNumber);
  await orderDetailsPage.addNoteTextarea.fill("Nota E2E test");
  await orderDetailsPage.addNoteButton.click();
  await ordersPage.expectSuccessBanner();
});

// 11. Bulk delete draft orders
test("SALEOR_ORDERS_11 - Bulk delete draft orders", async () => {
  const orderNumber = await createDraftOrder();
  await ordersPage.gotoDraftListView();
  await ordersPage.checkListRowsBasedOnIndexes([0]);
  await ordersPage.clickBulkDeleteButton();
  await ordersPage.deleteDialog.clickDeleteButton();
  await ordersPage.expectSuccessBanner();
});

async function createDraftOrder() {
  await ordersPage.gotoListView();
  await ordersPage.addOrderButton.click();
  await ordersPage.orderCreateDialog.completeOrderCreateDialogWithFirstChannel();
  await ordersPage.expectSuccessBanner();
  const currentUrl = ordersPage.page.url();
  const urlObject = new URL(currentUrl);
  const pathSegments = urlObject.pathname.split("/");
  return pathSegments.filter(Boolean).pop() || "test";
}

async function createOrder() {
  await createDraftOrder();
  await ordersPage.clickAddProductsButton();
  await ordersPage.addProductsDialog.selectVariantBySKU("618223581");
  await ordersPage.addProductsDialog.clickConfirmButton();
  await ordersPage.rightSideDetailsPage.clickEditCustomerButton();
  await ordersPage.rightSideDetailsPage.clickSearchCustomerInput();
  await ordersPage.rightSideDetailsPage.selectCustomer();
  await ordersPage.addressDialog.clickConfirmButton();
  await ordersPage.clickAddShippingCarrierButton();
  await ordersPage.shippingAddressDialog.pickAndConfirmFirstShippingMethod();
  await ordersPage.clickFinalizeButton();
  const currentUrl = ordersPage.page.url();
  const urlObject = new URL(currentUrl);
  const pathSegments = urlObject.pathname.split("/");
  return pathSegments.filter(Boolean).pop() || "test";
}
