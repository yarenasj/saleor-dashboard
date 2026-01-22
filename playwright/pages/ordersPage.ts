import { URL_LIST } from "@data/url";
import { BasePage } from "@pages/basePage";
import type { Page } from "@playwright/test";

export class OrdersPage extends BasePage {
  readonly page: Page;

  constructor(
    page: Page,
    readonly createOrderButton = page.getByTestId("create-order-button"),
    readonly channelAutocomplete = page.getByTestId("channel-autocomplete"),
    readonly orderPaymentCard = page.getByTestId("OrderPayment"),
    readonly markAsPaidButton = page.getByTestId("markAsPaidButton"),
    readonly orderBalanceStatus = page.getByTestId("payment-status"),
    readonly fulfillButton = page.getByTestId("fulfill-button"),
    readonly fulfilledOrderSection = page.getByTestId("fulfilled-order-section"),
    readonly topNavMenu = page.getByTestId("menu"),
    readonly showMoreButton = page.getByTestId("show-more-button"),
    readonly cancelOrderMenuItem = page.locator('[role="menuitem"]', { hasText: "Cancelar pedido" }),
    readonly addProductsButton = page.getByTestId("add-products-button"),
    readonly transactionReferenceInput = page
      .getByTestId("transaction-reference-input")
      .locator("input"),
  ) {
    super(page);
    this.page = page;
  }

  async gotoOrdersListView() {
    await this.page.goto(URL_LIST.orders);
  }

  async gotoDraftOrdersListView() {
    await this.page.goto(URL_LIST.draftOrders);
  }

  async clickCreateOrderButton() {
    await this.createOrderButton.click();
  }

  async selectFirstChannelInCreateOrderDialog() {
    // ChannelPickerDialog uses Combobox with data-test-id="channel-autocomplete"
    await this.channelAutocomplete.click();

    const options = this.page.getByTestId("select-option");

    await options.first().click();
    // Confirm button in ActionDialog has data-test-id="submit"
    await this.page.getByTestId("submit").click();
  }

  async openDraftFromRow(orderNumber: string) {
    const row = this.page.locator("table tr").filter({ hasText: orderNumber }).first();

    await row.click();
  }

  async openCancelDraftFromTopMenu() {
    // Open card/menu dropdown and click on localized "Cancelar pedido" entry
    await this.showMoreButton.click();
    await this.cancelOrderMenuItem.click();
  }

  async openCancelOrderFromTopMenu() {
    await this.showMoreButton.click();
    await this.cancelOrderMenuItem.click();
  }

  async assignCustomerToDraftOrder() {
    // Open customer edit combobox
    await this.page.getByTestId("edit-customer").click();

    const customerCombobox = this.page.getByTestId("select-customer");

    await customerCombobox.click();
    // Search explicitly for a customer with existing addresses (e.g. "ashley")
    await customerCombobox.fill("ashley");

    const allOptions = this.page.getByTestId("select-option");
    const ashleyOptions = allOptions.filter({ hasText: /ashley/i });

    const ashleyCount = await ashleyOptions.count();

    if (ashleyCount >= 2) {
      // Usar la segunda opción de Ashley como indicas
      await ashleyOptions.nth(1).click();
    } else if (ashleyCount === 1) {
      await ashleyOptions.first().click();
    } else {
      // Fallback a la primera opción disponible si no hay "ashley"
      await allOptions.first().click();
    }

    // Después de seleccionar Ashley, puede aparecer un diálogo de confirmación.
    // Si aparece, pulsa el botón de continuar/guardar (data-test-id="submit").
    const dialog = this.dialog.first();

    try {
      await dialog.waitFor({ state: "visible", timeout: 3000 });

      const submitButton = dialog.getByTestId("submit");

      if ((await submitButton.count()) > 0) {
        await submitButton.first().click();
      }
    } catch {
      // Si no hay diálogo o tarda más de 3s en aparecer, continuamos sin fallar.
    }
  }

  async assignShippingMethodToDraftOrder() {
    // Open shipping carrier dialog from order summary
    await this.page.getByTestId("add-shipping-carrier").click();

    const dialog = this.dialog.first();

    await dialog.waitFor({ state: "visible" });

    const selectShippingMethodInput = this.page.getByTestId("shipping-method-select");
    const shippingMethodOption = this.page.getByTestId("select-option");

    await selectShippingMethodInput.click();
    await shippingMethodOption.first().click();
    await this.page.getByTestId("confirm-button").click();
    await dialog.waitFor({ state: "hidden" });
  }

  async setShippingAddressForDraftOrder() {
    // Open shipping address edit dialog from customer card
    await this.page.getByTestId("edit-shipping-address").click();

    const dialog = this.dialog.first();

    await dialog.waitFor({ state: "visible" });

    const timestamp = Date.now();

    // Seleccionar la opción de "Añadir dirección" mediante el radio NEW_ADDRESS
    const newAddressRadio = dialog.locator('input[type="radio"][value="newAddress"]').first();
    await newAddressRadio.check();

    // Esperar a que aparezca el formulario de dirección asociado a NEW_ADDRESS
    const firstNameInput = this.page.getByTestId("first-name-input").locator("input");
    await firstNameInput.fill(`E2E Shipping ${timestamp}`);
    await this.page.getByTestId("last-name-input").locator("input").fill("Automation");
    await dialog.locator('input[name="streetAddress1"]').fill("Teczowa 7");
    await dialog.locator('input[name="city"]').fill("WROCLAW");

    await dialog.getByTestId("submit").click();
    await dialog.waitFor({ state: "hidden" });
  }

  async setBillingAddressForOrder() {
    await this.page.getByTestId("edit-billing-address").click();

    const dialog = this.dialog.first();

    await dialog.waitFor({ state: "visible" });

    const timestamp = Date.now();

    // Seleccionar la opción de "Añadir dirección" mediante el radio NEW_ADDRESS
    const newAddressRadio = dialog.locator('input[type="radio"][value="newAddress"]').first();
    await newAddressRadio.click();

    // Esperar a que aparezca el formulario de dirección asociado a NEW_ADDRESS
    const firstNameInput = this.page.getByTestId("first-name-input").locator("input");
    await firstNameInput.fill(`E2E Billing ${timestamp}`);
    await dialog.locator('input[name="lastName"]').fill("Automation");
    await dialog.locator('input[name="streetAddress1"]').fill("Teczowa 7");
    await dialog.locator('input[name="city"]').fill("WROCLAW");

    await dialog.getByTestId("submit").click();
    await dialog.waitFor({ state: "hidden" });
  }

  async confirmDialog() {
    await this.dialog.getByTestId("submit").click();
  }

  async clickFulfillButtonOnOrderDetails() {
    await this.fulfillButton.click();
  }

  async clickFulfillConfirmButton() {
    await this.page.getByTestId("button-bar-confirm").click();
  }

  async selectFirstWarehouseOnFulfillPage() {
    // En la página de fulfill, hay una única línea con un botón para seleccionar warehouse
    const selectWarehouseButton = this.page.getByTestId("select-warehouse-button").first();

    await selectWarehouseButton.click();

    const dialog = this.dialog.first();

    await dialog.waitFor({ state: "visible" });

    // Seleccionar el primer warehouse disponible (primer radio)
    const firstRadio = dialog.locator('input[type="radio"]').first();
    await firstRadio.check();

    // Confirmar con el botón "Select" / "Seleccionar"
    await dialog.getByRole("button", { name: /Select|Seleccionar/i }).click();

    await dialog.waitFor({ state: "hidden" });
  }

  async clickMarkAsPaid() {
    await this.page.getByTestId("markAsPaidButton").click();
  }

  async fillTransactionReference(reference: string) {
    await this.transactionReferenceInput.fill(reference);
  }

  async openAddProductsDialog() {
    await this.addProductsButton.click();
  }

  async addFirstVariantFromAddProductsDialog() {
    const dialog = this.dialog.first();

    await dialog.waitFor({ state: "visible" });

    const firstVariantRow = dialog.getByTestId("variant").first();

    await firstVariantRow.getByRole("checkbox").click();

    await dialog.getByTestId("confirm-button").click();

    await dialog.waitFor({ state: "hidden" });
  }
}
