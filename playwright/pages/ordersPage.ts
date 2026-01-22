import { URL_LIST } from "@data/url";
import { BasePage } from "@pages/basePage";
import type { Page } from "@playwright/test";

export class OrdersPage extends BasePage {
  readonly page: Page;

  constructor(
    page: Page,
    readonly createOrderButton = page.getByTestId("create-order-button"),
    readonly orderTableRow = page.getByTestId("order-table-row"),
    readonly statusInfo = page.getByTestId("status-info"),
    readonly orderFulfillment = page.getByTestId("order-fulfillment"),
    readonly fulfillButton = page.getByTestId("fulfill-button"),
    readonly markAsPaidButton = page.getByTestId("markAsPaidButton"),
    readonly editShippingAddressButton = page.getByTestId("edit-shipping-address"),
    readonly editBillingAddressButton = page.getByTestId("edit-billing-address"),
    readonly editCustomerButton = page.getByTestId("edit-customer"),
    readonly selectCustomer = page.getByTestId("select-customer"),
    readonly customerEmail = page.getByTestId("customer-email"),
    readonly shippingAddressSection = page.getByTestId("shipping-address-section"),
    readonly billingAddressSection = page.getByTestId("billing-address-section"),
    readonly cancelFulfillmentButton = page.getByTestId("cancel-fulfillment-button"),
    readonly addProductsButton = page.getByTestId("add-products-button"),
    readonly confirmButton = page.getByTestId("confirm-button"),
    readonly backButton = page.getByTestId("back-button"),
  ) {
    super(page);
    this.page = page;
  }

  async gotoOrderListView() {
    await this.page.goto(URL_LIST.orders);
  }

  async gotoExistingOrderPage(orderId: string) {
    const orderUrl = URL_LIST.orders + orderId;

    await console.log("Navigating to order details: " + orderUrl);
    await this.page.goto(orderUrl);
  }

  async goToExistingOrderPage(orderId: string) {
    await this.gotoExistingOrderPage(orderId);
  }

  async clickCreateOrderButton() {
    await this.createOrderButton.click();
  }

  async clickFulfillButton() {
    await this.fulfillButton.waitFor({ state: "visible", timeout: 10000 });
    await this.fulfillButton.click();
  }

  async clickMarkAsPaidButton() {
    await this.markAsPaidButton.waitFor({ state: "visible", timeout: 10000 });
    await this.markAsPaidButton.click();
  }

  async clickEditShippingAddressButton() {
    await this.editShippingAddressButton.waitFor({ state: "visible", timeout: 10000 });
    await this.editShippingAddressButton.click();
  }

  async clickEditBillingAddressButton() {
    await this.editBillingAddressButton.waitFor({ state: "visible", timeout: 10000 });
    await this.editBillingAddressButton.click();
  }

  async clickEditCustomerButton() {
    await this.editCustomerButton.click();
  }

  async clickCancelFulfillmentButton() {
    await this.cancelFulfillmentButton.click();
  }

  async clickAddProductsButton() {
    await this.addProductsButton.click();
  }

  async clickConfirmButton() {
    await this.confirmButton.click();
  }

  async clickBackButton() {
    await this.backButton.click();
  }

  async cancelOrder() {
    // Click en el menú de acciones
    const menuButton = this.page.getByTestId("menu");
    await menuButton.waitFor({ state: "visible", timeout: 10000 });
    await menuButton.click();
    await this.page.waitForTimeout(500);
    // Click en "Cancel order"
    const cancelOption = this.page.getByText("Cancel order");
    await cancelOption.waitFor({ state: "visible", timeout: 5000 });
    await cancelOption.click();
  }

  async addNoteToOrder(note: string) {
    // Buscar el textarea de notas y agregar una nota
    const noteTextarea = this.page.locator('textarea[placeholder*="Deja tu nota"]');
    await noteTextarea.waitFor({ state: "visible", timeout: 10000 });
    await noteTextarea.fill(note);
    await this.page.waitForTimeout(500);
    const sendButton = this.page.getByRole("button", { name: /Enviar|Send/i });
    await sendButton.waitFor({ state: "visible", timeout: 5000 });
    await sendButton.click();
  }

  async clickAddShippingCarrierButton() {
    const addShippingButton = this.page.getByTestId("add-shipping-carrier");
    await addShippingButton.waitFor({ state: "visible", timeout: 5000 });
    await addShippingButton.click();
  }

  async clickFinalizeButton() {
    const finalizeButton = this.page.getByTestId("button-bar-confirm");
    await finalizeButton.waitFor({ state: "visible", timeout: 5000 });
    await finalizeButton.click();
  }

  async goToOrdersListView() {
    await this.gotoOrderListView();
  }
}
