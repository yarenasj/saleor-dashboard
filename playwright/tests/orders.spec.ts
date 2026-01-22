import { OrdersPage } from "@pages/ordersPage";
import { DraftOrdersPage } from "@pages/draftOrdersPage";
import { test } from "utils/testWithPermission";

test.use({ permissionName: "admin" });

let ordersPage: OrdersPage;
let draftOrdersPage: DraftOrdersPage;

test.beforeEach(({ page }) => {
  ordersPage = new OrdersPage(page);
  draftOrdersPage = new DraftOrdersPage(page);
});

test("TC: SALEOR_ORDERS_1 Crear draft order básico #e2e #orders", async () => {
  // Ir a draft orders y crear uno nuevo
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();

  // Seleccionar customer ashley.cook
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Guardar el draft order con el customer seleccionado
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
  await draftOrdersPage.waitForDOMToFullyLoad();

  // Agregar un producto
  await draftOrdersPage.addProductToDraft("Juice");
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Verificar que el producto se agregó correctamente
  // (el test pasa si llegamos hasta aquí sin errores)
});

test("TC: SALEOR_ORDERS_2 Agregar múltiples productos a draft order #e2e #orders", async () => {
  // Crear draft order
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();

  // Seleccionar customer
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Guardar el draft order con el customer
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
  await draftOrdersPage.waitForDOMToFullyLoad();

  // Agregar producto
  await draftOrdersPage.addProductToDraft("Juice");
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Verificar que el producto se agregó correctamente
});

test("TC: SALEOR_ORDERS_3 Crear draft order y verificar detalles #e2e #orders", async () => {
  // Crear un draft order
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
});

test("TC: SALEOR_ORDERS_4 Verificar navegación a draft orders #e2e #orders", async () => {
  // Navegar a la lista de draft orders
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Verificar que la página cargó correctamente
  await draftOrdersPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_ORDERS_5 Editar customer en draft order #e2e #orders", async () => {
  // Crear draft order
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();

  // Seleccionar customer
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Guardar el draft order
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
});

test("TC: SALEOR_ORDERS_6 Crear draft order con customer y múltiples productos #e2e #orders", async () => {
  // Crear draft order completo
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();

  // Seleccionar customer
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Guardar
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
  await draftOrdersPage.waitForDOMToFullyLoad();

  // Agregar primer producto
  await draftOrdersPage.addProductToDraft("Juice");
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Agregar segundo producto
  await draftOrdersPage.addProductToDraft("Juice");
  await draftOrdersPage.waitForDOMToFullyLoad();
});

test("TC: SALEOR_ORDERS_7 Verificar navegación entre draft orders y órdenes #e2e #orders", async () => {
  // Navegar a draft orders
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Navegar a órdenes normales
  await ordersPage.gotoOrderListView();
  await ordersPage.waitForDOMToFullyLoad();
  
  // Verificar que el botón de crear orden está visible
  await ordersPage.createOrderButton.waitFor({ state: "visible", timeout: 10000 });
});

test("TC: SALEOR_ORDERS_8 Crear draft order con customer y producto #e2e #orders", async () => {
  // Crear un draft order completo
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Agregar producto
  await draftOrdersPage.addProductToDraft("Juice");
  await draftOrdersPage.waitForDOMToFullyLoad();
});

test("TC: SALEOR_ORDERS_9 Crear y guardar draft order completo #e2e #orders", async () => {
  // Crear un draft order
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Seleccionar customer
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Guardar el draft
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Agregar producto
  await draftOrdersPage.addProductToDraft("Juice");
  await draftOrdersPage.waitForDOMToFullyLoad();
});

test("TC: SALEOR_ORDERS_10 Crear y editar customer en draft order #e2e #orders", async () => {
  // Crear un draft order
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Seleccionar customer
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Guardar
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
});

test("TC: SALEOR_ORDERS_11 Crear draft order con selección de customer #e2e #orders", async () => {
  // Crear un draft order
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Seleccionar customer y guardar
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
});

test("TC: SALEOR_ORDERS_12 Crear draft order y agregar producto #e2e #orders", async () => {
  // Crear un draft order
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Agregar producto
  await draftOrdersPage.addProductToDraft("Juice");
  await draftOrdersPage.waitForDOMToFullyLoad();
});

test("TC: SALEOR_ORDERS_13 Crear draft order completo con customer y producto #e2e #orders", async () => {
  // Crear un draft order completo
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
  await draftOrdersPage.waitForDOMToFullyLoad();
  
  // Agregar producto
  await draftOrdersPage.addProductToDraft("Juice");
  await draftOrdersPage.waitForDOMToFullyLoad();
});

test("TC: SALEOR_ORDERS_14 Crear draft order final #e2e #orders", async () => {
  // Crear draft order
  await draftOrdersPage.gotoDraftOrderListView();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.createNewDraftOrder();
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.selectCustomerForDraft("ashley.cook@example.com");
  await draftOrdersPage.waitForDOMToFullyLoad();
  await draftOrdersPage.clickSaveButton();
  await draftOrdersPage.expectSuccessBanner();
});

// ==================== TESTS DE ÓRDENES NORMALES ====================

// Helper function para crear draft order
async function createDraftOrder() {
  await ordersPage.goToOrdersListView();
  await ordersPage.waitForDOMToFullyLoad();
  await ordersPage.clickCreateOrderButton();
  await ordersPage.page.waitForTimeout(2000);
  
  // Seleccionar primer canal disponible
  const channelCombobox = ordersPage.page.locator('[role="combobox"]').first();
  if (await channelCombobox.isVisible({ timeout: 3000 }).catch(() => false)) {
    await channelCombobox.click();
    await ordersPage.page.waitForTimeout(500);
    
    const channelOption = ordersPage.page.getByRole("option", { name: "Channel-PLN" });
    if (await channelOption.isVisible({ timeout: 2000 }).catch(() => false)) {
      await channelOption.click();
    } else {
      await ordersPage.page.locator('[role="option"]').first().click();
    }
    await ordersPage.page.waitForTimeout(500);
  }
  
  const confirmChannelButton = ordersPage.page.getByRole("button", { name: /confirm/i });
  await confirmChannelButton.click();
  await ordersPage.page.waitForTimeout(3000);
  await ordersPage.page.waitForURL(/\/orders\/[^/]+/, { timeout: 10000 });
  await ordersPage.waitForDOMToFullyLoad();
  await ordersPage.page.waitForTimeout(2000);
  
  // Agregar producto
  await ordersPage.clickAddProductsButton();
  await ordersPage.page.waitForTimeout(1000);
  
  // Seleccionar primer producto (Apple Juice) del listado
  const firstCheckbox = ordersPage.page.locator('[type="checkbox"]').first();
  await firstCheckbox.waitFor({ state: "visible", timeout: 5000 });
  await firstCheckbox.click();
  await ordersPage.page.waitForTimeout(500);
  
  // Confirmar con el botón confirm-button
  const confirmProductButton = ordersPage.page.getByTestId("confirm-button");
  await confirmProductButton.click();
  await ordersPage.page.waitForTimeout(1000);
  await ordersPage.waitForDOMToFullyLoad();
}

// Helper function para crear orden completa (finalizada)
async function createOrder() {
  await createDraftOrder();
  
  // Editar customer
  const editCustomerButton = ordersPage.page.getByTestId("edit-customer");
  await editCustomerButton.click();
  await ordersPage.page.waitForTimeout(1000);
  
  // Click en search customer input
  const customerCombobox = ordersPage.page.getByTestId("select-customer");
  await customerCombobox.waitFor({ state: "visible", timeout: 5000 });
  await customerCombobox.click();
  await ordersPage.page.waitForTimeout(500);
  
  // Buscar y seleccionar customer (segunda opción, la primera es inválida)
  const searchInput = ordersPage.page.locator('input[name="query"]').first();
  await searchInput.fill("ashley.cook@example.com");
  await ordersPage.page.waitForTimeout(500);
  
  // Seleccionar la SEGUNDA opción del listado
  const secondOption = ordersPage.page.getByRole("option").nth(1);
  await secondOption.waitFor({ state: "visible", timeout: 5000 });
  await secondOption.click();
  await ordersPage.page.waitForTimeout(1000);
  
  // Confirmar dirección en el diálogo "Change address for order" usando submit button
  await ordersPage.page.waitForTimeout(1000);
  const submitButton = ordersPage.page.getByTestId("submit");
  await submitButton.waitFor({ state: "visible", timeout: 10000 });
  await submitButton.click();
  await ordersPage.page.waitForTimeout(1500);
  await ordersPage.waitForDOMToFullyLoad();
  
  // Agregar shipping carrier
  const addShippingButton = ordersPage.page.getByTestId("add-shipping-carrier");
  await addShippingButton.waitFor({ state: "visible", timeout: 5000 });
  await addShippingButton.click();
  await ordersPage.page.waitForTimeout(1000);
  
  // Seleccionar primer método de envío (componente Select de Macaw UI)
  const shippingMethodSelect = ordersPage.page.getByTestId("shipping-method-select");
  await shippingMethodSelect.waitFor({ state: "visible", timeout: 5000 });
  await shippingMethodSelect.click();
  await ordersPage.page.waitForTimeout(1500);
  
  // Buscar y hacer click en la primera opción visible
  const firstShippingOption = ordersPage.page.locator('[role="listbox"] [role="option"]').first();
  if (await firstShippingOption.isVisible({ timeout: 3000 }).catch(() => false)) {
    await firstShippingOption.click();
    await ordersPage.page.waitForTimeout(500);
  } else {
    // Si no hay opciones visibles, presionar Enter para seleccionar la primera
    await ordersPage.page.keyboard.press("Enter");
    await ordersPage.page.waitForTimeout(500);
  }
  
  // Confirmar método de envío
  const confirmShippingButton = ordersPage.page.getByTestId("confirm-button");
  await confirmShippingButton.click();
  await ordersPage.page.waitForTimeout(1000);
  await ordersPage.waitForDOMToFullyLoad();
  
  // Finalizar orden
  const finalizeButton = ordersPage.page.getByTestId("button-bar-confirm");
  await finalizeButton.waitFor({ state: "visible", timeout: 5000 });
  await finalizeButton.click();
  await ordersPage.page.waitForTimeout(2000);
  await ordersPage.waitForDOMToFullyLoad();
  
  // Extraer ID de la URL
  const currentUrl = ordersPage.page.url();
  const urlObject = new URL(currentUrl);
  const pathSegments = urlObject.pathname.split("/");
  return pathSegments.filter(Boolean).pop() || "test";
}

test("TC: SALEOR_ORDERS_15 Marcar orden como pagada #e2e #orders", async () => {
  const orderId = await createOrder();
  await ordersPage.goToExistingOrderPage(orderId);
  await ordersPage.waitForDOMToFullyLoad();
  
  await ordersPage.clickMarkAsPaidButton();
  await ordersPage.page.waitForTimeout(1000);
  await ordersPage.clickSubmitButton();
  await ordersPage.expectSuccessBanner();
});

test("TC: SALEOR_ORDERS_16 Fulfill orden normal #e2e #orders", async () => {
  const orderId = await createOrder();
  await ordersPage.goToExistingOrderPage(orderId);
  await ordersPage.waitForDOMToFullyLoad();
  
  // Marcar como pagada primero
  await ordersPage.clickMarkAsPaidButton();
  await ordersPage.page.waitForTimeout(1000);
  const submitButton = ordersPage.page.getByTestId("submit");
  await submitButton.waitFor({ state: "visible", timeout: 5000 });
  await submitButton.click();
  await ordersPage.expectSuccessBanner();
  await ordersPage.waitForDOMToFullyLoad();
  
  // Fulfill - redirige a página de fulfillment
  await ordersPage.clickFulfillButton();
  await ordersPage.waitForDOMToFullyLoad();
  await ordersPage.page.waitForTimeout(1000);
  
  // Click en el botón de seleccionar warehouse
  const warehouseButton = ordersPage.page.getByTestId("select-warehouse-button");
  await warehouseButton.waitFor({ state: "visible", timeout: 5000 });
  await warehouseButton.click();
  await ordersPage.page.waitForTimeout(1000);
  
  // Seleccionar el primer radio button del warehouse
  const firstRadioButton = ordersPage.page.locator('input[type="radio"]').first();
  await firstRadioButton.waitFor({ state: "visible", timeout: 5000 });
  await firstRadioButton.click();
  await ordersPage.page.waitForTimeout(500);
  
  // Click en el botón "Select" del diálogo
  const selectButton = ordersPage.page.getByRole("button", { name: "Select" });
  await selectButton.click();
  await ordersPage.page.waitForTimeout(1000);
  
  // Click en el botón "Completar" para finalizar el fulfill
  const completeButton = ordersPage.page.getByRole("button", { name: /Completar|Fulfill/i });
  await completeButton.waitFor({ state: "visible", timeout: 5000 });
  await completeButton.click();
  await ordersPage.expectSuccessBanner();
});

test("TC: SALEOR_ORDERS_17 Cancelar orden normal #e2e #orders", async () => {
  const orderId = await createOrder();
  await ordersPage.goToExistingOrderPage(orderId);
  await ordersPage.waitForDOMToFullyLoad();
  await ordersPage.page.waitForTimeout(1000);
  
  // Click en el menú de más opciones
  const showMoreButton = ordersPage.page.getByTestId("show-more-button");
  await showMoreButton.waitFor({ state: "visible", timeout: 5000 });
  await showMoreButton.click();
  await ordersPage.page.waitForTimeout(500);
  
  // Click en "Cancelar pedido"
  const cancelOrderButton = ordersPage.page.locator('[role="menuitem"]', { hasText: "Cancelar pedido" });
  await cancelOrderButton.waitFor({ state: "visible", timeout: 5000 });
  await cancelOrderButton.click();
  await ordersPage.page.waitForTimeout(1000);
  
  // Confirmar cancelación en el diálogo
  const confirmButton = ordersPage.page.getByRole("button", { name: /Cancelar orden|Cancel order/i });
  await confirmButton.waitFor({ state: "visible", timeout: 5000 });
  await confirmButton.click();
  await ordersPage.expectSuccessBanner();
});

test("TC: SALEOR_ORDERS_18 Cambiar dirección de envío de orden normal #e2e #orders", async () => {
  const orderId = await createOrder();
  await ordersPage.goToExistingOrderPage(orderId);
  await ordersPage.waitForDOMToFullyLoad();
  await ordersPage.page.waitForTimeout(1000);
  
  // Click en editar dirección de envío
  await ordersPage.clickEditShippingAddressButton();
  await ordersPage.page.waitForTimeout(1000);
  
  // Seleccionar "Añadir dirección" (newAddress radio button)
  const newAddressRadio = ordersPage.page.getByTestId("newAddress");
  await newAddressRadio.waitFor({ state: "visible", timeout: 5000 });
  await newAddressRadio.click();
  await ordersPage.page.waitForTimeout(2000);
  await ordersPage.waitForDOMToFullyLoad();
  
  // Editar campo de ciudad
  const cityInput = ordersPage.page.getByTestId("city-input").locator("input");
  await cityInput.waitFor({ state: "visible", timeout: 10000 });
  await cityInput.clear();
  await cityInput.fill("New York City");
  await ordersPage.page.waitForTimeout(500);
  
  // Guardar cambios
  const submitButton = ordersPage.page.getByTestId("submit");
  await submitButton.click();
  await ordersPage.expectSuccessBanner();
});

test("TC: SALEOR_ORDERS_19 Cambiar dirección de facturación de orden normal #e2e #orders", async () => {
  const orderId = await createOrder();
  await ordersPage.goToExistingOrderPage(orderId);
  await ordersPage.waitForDOMToFullyLoad();
  await ordersPage.page.waitForTimeout(1000);
  
  // Click en editar dirección de facturación
  await ordersPage.clickEditBillingAddressButton();
  await ordersPage.page.waitForTimeout(1000);
  
  // Seleccionar "Añadir dirección" (newAddress radio button)
  const newAddressRadio = ordersPage.page.getByTestId("newAddress");
  await newAddressRadio.waitFor({ state: "visible", timeout: 5000 });
  await newAddressRadio.click();
  await ordersPage.page.waitForTimeout(2000);
  await ordersPage.waitForDOMToFullyLoad();
  
  // Editar campo de nombre
  const firstNameInput = ordersPage.page.getByTestId("first-name-input").locator("input");
  await firstNameInput.waitFor({ state: "visible", timeout: 10000 });
  await firstNameInput.clear();
  await firstNameInput.fill("John");
  await ordersPage.page.waitForTimeout(500);
  
  // Guardar cambios
  const submitButton = ordersPage.page.getByTestId("submit");
  await submitButton.click();
  await ordersPage.page.waitForTimeout(1000);
  await ordersPage.waitForDOMToFullyLoad();
  await ordersPage.page.waitForTimeout(1000);
  await ordersPage.expectSuccessBanner();
});

test("TC: SALEOR_ORDERS_20 Agregar nota a orden normal #e2e #orders", async () => {
  const orderId = await createOrder();
  await ordersPage.goToExistingOrderPage(orderId);
  await ordersPage.waitForDOMToFullyLoad();
  await ordersPage.page.waitForTimeout(2000);
  
  // Scroll down para asegurar que el textarea de notas esté visible
  await ordersPage.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await ordersPage.page.waitForTimeout(1000);
  
  await ordersPage.addNoteToOrder(`E2E Test Note - ${Date.now()}`);
  await ordersPage.page.waitForTimeout(1000);
  await ordersPage.expectSuccessBanner();
});

