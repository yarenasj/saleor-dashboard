import { Locator, Page, expect } from "@playwright/test";
import { BasePage } from "./basePage";
import { URL_LIST } from "@data/url";

export class OrdersPage extends BasePage {
  // Locators - Orders List
  readonly createOrderButton: Locator;
  readonly searchInput: Locator;
  readonly filterButton: Locator;
  readonly emptyStateMessage: Locator;
  readonly channelNameInput: Locator;
  readonly channelOption: Locator;

  // Locators - Order Details
  readonly orderHeader: Locator;
  readonly customerName: Locator;
  readonly customerEmail: Locator;
  readonly paymentSection: Locator;
  readonly paymentStatus: Locator;
  readonly fulfillmentSection: Locator;
  readonly customerSelector: Locator;

  // Locators - Actions
  readonly fulfillButton: Locator;
  readonly showMoreButton: Locator;
  readonly cancelOrderButton: Locator;
  readonly markAsPaidButton: Locator;
  readonly addTrackingButton: Locator;
  readonly editShippingAddressButton: Locator;
  readonly confirmButtonSubmit: Locator;

  // Locators - Draft Orders
  readonly draftOrdersTab: Locator;
  readonly draftOrdersList: Locator;
  readonly finalizeDraftButton: Locator;
  readonly addProductButton: Locator;
  readonly addCustomerButton: Locator;

  // Locators - Modals/Dialogs
  readonly confirmDialog: Locator;
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;
  readonly closeDialogButton: Locator;
  readonly backButton: Locator;
  readonly orderFulfillDialog: Locator;
  readonly markAsPaidDialog: Locator;
  readonly customerAddressOption: Locator;

  // Locators - Filters
  readonly statusFilter: Locator;
  readonly dateRangeFilter: Locator;
  readonly channelFilter: Locator;
  readonly clearFiltersButton: Locator;

  // Locators - Order Settings
  readonly orderSettingsLink: Locator;
  readonly autoConfirmCheckbox: Locator;
  readonly autoFulfillGiftCardCheckbox: Locator;

  // Locators - Notifications
  readonly successNotification: Locator;

  constructor(page: Page) {
    super(page);

    // Orders List
    this.createOrderButton = page.locator('[data-test-id="create-order-button"]');
    this.searchInput = page.locator('[data-test-id="search-input"]');
    this.filterButton = page.locator('[data-test-id="filter-button"]');
    this.emptyStateMessage = page.locator('[data-test-id="empty-state"]');
    this.channelNameInput = page.getByTestId("channel-autocomplete");
    this.channelOption = page.getByTestId("select-option");
    this.confirmButtonSubmit = page.getByTestId("submit");

    // Order Details
    this.orderHeader = page.getByTestId("page-header");
    this.customerName = page.locator('[data-test-id="customer-name"]');
    this.customerEmail = page.locator('[data-test-id="customer-email"]');
    this.paymentSection = page.getByTestId("OrderPayment");
    this.paymentStatus = page.locator('[data-test-id="payment-status"]');
    this.fulfillmentSection = page.locator('[data-test-id="fulfillment-section"]');
    this.customerSelector = page.getByTestId("select-customer");

    // Actions
    this.fulfillButton = page.getByTestId("fulfill-button");
    this.showMoreButton = page.getByTestId("show-more-button");
    this.markAsPaidButton = page.locator('[data-test-id="mark-as-paid-button"]');
    this.addTrackingButton = page.locator('[data-test-id="add-tracking-button"]');
    this.editShippingAddressButton = page.getByTestId("edit-shipping-address");
    this.cancelOrderButton = page.locator('[role="menuitem"]', { hasText: "Cancelar pedido" });

    // Draft Orders
    this.draftOrdersTab = page.locator('[data-test-id="drafts-tab"]');
    this.draftOrdersList = page.locator('[data-test-id="drafts-list"]');
    this.finalizeDraftButton = page.getByTestId("button-bar-confirm");
    this.addProductButton = page.getByTestId("add-products-button");
    this.addCustomerButton = page.getByTestId("edit-customer");

    // Modals/Dialogs
    this.confirmDialog = page.locator('[role="dialog"]');
    this.confirmButton = page.getByTestId("confirm-button");
    this.cancelButton = page.locator(
      '[data-test-id="cancel-button"], [data-test-id="back-button"]',
    );
    this.orderFulfillDialog = page.locator('[data-test-id="order-fulfill-dialog"]');
    this.markAsPaidDialog = page.locator('[data-test-id="mark-as-paid-dialog"]');
    this.backButton = page.getByTestId("back");
    this.customerAddressOption = page.getByTestId("customerAddress");
    this.closeDialogButton = page.getByTestId("close-button");

    // Filters
    this.statusFilter = page.locator('[data-test-id="status-filter"]');
    this.dateRangeFilter = page.locator('[data-test-id="date-range-filter"]');
    this.channelFilter = page.locator('[data-test-id="channel-filter"]');
    this.clearFiltersButton = page.locator('[data-test-id="clear-filters"]');

    // Settings
    this.orderSettingsLink = page.locator('[href*="/orders/settings"]');
    this.autoConfirmCheckbox = page.locator(
      '[data-test-id="automatically-confirm-all-new-orders-checkbox"]',
    );
    this.autoFulfillGiftCardCheckbox = page.locator(
      '[data-test-id="automatically-fulfill-non-shippable-gift-cards-checkbox"]',
    );
    this.successNotification = page.locator('[data-test-type="success"]');
  }

  // Navigation Methods
  async gotoOrdersList() {
    await this.page.goto("/orders");
    await this.waitForGrid();
  }

  async gotoDraftOrders() {
    await this.page.goto("/orders/drafts");
    await this.waitForGrid();
  }

  async gotoOrderSettings() {
    await this.page.goto("/orders/settings");
    await this.page.waitForLoadState("networkidle");
  }

  async gotoCreateOrder() {
    await this.gotoOrdersList();

    // Hacer clic en crear orden
    await this.clickCreateOrderButton();
    await this.completeOrderCreateDialogWithFirstChannel();
  }

  // Search & Filter Methods
  async searchOrderByNumber(orderNumber: string) {
    await this.searchInput.fill(orderNumber);
    await this.page.keyboard.press("Enter");
    await this.page.waitForTimeout(1000);
  }

  async applyStatusFilter(status: string) {
    await this.filterButton.click();
    await this.statusFilter.click();
    await this.page.locator(`[data-test-id="select-option-${status}"]`).click();
    await this.page.waitForTimeout(1000);
  }

  async clearFilters() {
    await this.clearFiltersButton.click();
    await this.page.waitForTimeout(1000);
  }

  async getOrdersCount(): Promise<number> {
    await this.page.waitForLoadState("networkidle");
    await this.waitForGrid();

    // Contar las filas del grid (excluyendo header)
    const rows = await this.gridCanvas
      .locator('tr[role="row"]')
      .filter({ has: this.page.locator('td[role="gridcell"]') })
      .count();

    return rows;
  }

  async expectOrderInList(orderNumber: string) {
    await this.waitForGrid();

    const cell = this.gridCanvas.locator(`td[role="gridcell"]`, {
      hasText: `${orderNumber}`,
    });

    expect(cell).toBeDefined();
  }

  async expectCustomerSectionVisible() {
    await expect(this.addCustomerButton).toBeVisible({ timeout: 10000 });
  }

  async expectPaymentSectionVisible() {
    await expect(this.paymentSection).toBeVisible({ timeout: 10000 });
  }

  async expectOrderLinesVisible() {
    await expect(this.gridCanvas).toBeVisible({ timeout: 10000 });
  }

  // Draft Order Methods
  async clickCreateOrderButton() {
    await this.createOrderButton.click();
    await this.page.waitForLoadState("networkidle");
  }

  async expandChannelsSearchList() {
    await this.channelNameInput.click();
  }

  async completeOrderCreateDialogWithFirstChannel() {
    await this.expandChannelsSearchList();
    await this.channelOption.first().click();
    await this.confirmButtonSubmit.click();
  }

  async clickAddProductButton() {
    await this.addProductButton.click();
  }

  async selectProductInDialog(productName: string) {
    await this.page
      .locator('[data-test-id="product-row"]', { hasText: productName })
      .first()
      .click();
    await this.confirmButton.click();
    await this.page.waitForTimeout(1000);
  }

  async clickAddCustomerButton() {
    await this.addCustomerButton.click();
    await this.page.waitForTimeout(500);
  }

  async selectCustomerInDialog(customerEmail: string) {
    await this.page
      .locator('[data-test-id="customer-row"]', { hasText: customerEmail })
      .first()
      .click();
    await this.confirmButton.click();
    await this.page.waitForTimeout(1000);
  }

  async clickFinalizeDraft() {
    await this.finalizeDraftButton.click();
    await this.confirmDialog.waitFor({ state: "visible", timeout: 5000 });
  }

  async confirmFinalizeDraft() {
    await this.confirmButton.click();
    await this.page.waitForLoadState("networkidle");
    await this.waitForSuccessNotification();
  }

  // Order Action Methods
  async clickFulfillButton() {
    await this.fulfillButton.click();
    await this.page.waitForLoadState("networkidle");
  }

  async fulfillOrder() {
    // Asume que estamos en la página de fulfill
    await this.page.locator('[data-test-id="fulfill-button"]').click();
    await this.confirmButton.click();
    await this.waitForSuccessNotification();
  }

  async clickMarkAsPaid() {
    await this.markAsPaidButton.click();
    await this.markAsPaidDialog.waitFor({ state: "visible", timeout: 5000 });
  }

  async confirmMarkAsPaid() {
    await this.confirmButton.click();
    await this.waitForSuccessNotification();
  }

  async confirmCancelOrder() {
    await this.confirmButton.click();
    await this.waitForSuccessNotification();
  }

  async clickEditShippingAddress() {
    await this.editShippingAddressButton.click();
  }

  async editShippingAddressField(field: string, value: string) {
    const input = this.page.locator(`[name="${field}"]`);
    await input.clear();
    await input.fill(value);
  }

  async saveEditedAddress() {
    await this.confirmButton.click();
    await this.waitForSuccessNotification();
  }

  // Settings Methods
  async toggleAutoConfirmOrders(enable: boolean) {
    const checkbox = this.autoConfirmCheckbox;
    const isChecked = await checkbox.isChecked();

    if ((enable && !isChecked) || (!enable && isChecked)) {
      await checkbox.click();
    }
  }

  async toggleAutoFulfillGiftCards(enable: boolean) {
    const checkbox = this.autoFulfillGiftCardCheckbox;
    const isChecked = await checkbox.isChecked();

    if ((enable && !isChecked) || (!enable && isChecked)) {
      await checkbox.click();
    }
  }

  async saveSettings() {
    await this.finalizeDraftButton.click();
    await this.waitForSuccessNotification();
  }

  async expectPaymentStatusVisible() {
    await expect(this.paymentStatus).toBeVisible({ timeout: 10000 });
  }

  async expectFulfillButtonVisible() {
    await expect(this.fulfillButton).toBeVisible({ timeout: 10000 });
  }

  async expectCancelButtonVisible() {
    await expect(this.showMoreButton).toBeVisible({ timeout: 10000 });
  }

  // Modal Methods
  async waitForDialog() {
    await this.confirmDialog.waitFor({ state: "visible", timeout: 10000 });
  }

  async closeDialog() {
    await this.backButton.click();
    await this.page.waitForTimeout(500);
  }

  async closeDialogTwo() {
    await this.closeDialogButton.click();
    await this.page.waitForTimeout(500);
  }

  // Helper Methods
  async waitForOrdersPageLoad() {
    await this.page.waitForLoadState("networkidle");
    await this.page.waitForTimeout(1000);
  }

  async expectPageNotToHave500Error() {
    const bodyText = await this.page.locator("body").textContent();
    expect(bodyText).not.toContain("500");
    expect(bodyText).not.toContain("Internal Server Error");
  }

  async waitForSuccessNotification() {
    await this.successNotification.waitFor({ state: "visible", timeout: 10000 });
  }

  async goToExistingOrderPage(orderId: string) {
    await this.goToExistingOrderPageNoProducts(orderId);
    await this.waitForGrid();
    await this.waitForGrid();
  }

  async goToExistingOrderPageNoProducts(orderId: string) {
    const orderLink = URL_LIST.orders + orderId;

    console.log("Navigating to order details view: " + orderLink);
    await this.page.goto(orderLink);
    await this.waitForDOMToFullyLoad();
  }

  async getFirstOrderNumber(): Promise<string | null> {
    await this.waitForGrid();

    // Obtener el texto de la primera celda de la primera fila (columna 1)
    const firstCell = this.gridCanvas.locator("#glide-cell-1-0");
    const cellText = await firstCell.textContent();

    // Extraer el número (ej: "#72" -> "72")
    return cellText?.replace("#", "") || null;
  }
}
