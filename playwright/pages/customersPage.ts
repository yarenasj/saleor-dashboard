import { Locator, Page, expect } from "@playwright/test";
import { BasePage } from "./basePage";
import { URL_LIST } from "@data/url";

export class CustomersPage extends BasePage {
  readonly page: Page;

  // ============================================
  // LOCATORS - Customers List Page
  // ============================================
  readonly createCustomerButton: Locator;
  readonly searchInput: Locator;
  readonly bulkDeleteButton: Locator;
  readonly customersDataGrid: Locator;
  readonly dataGridCanvas: Locator;
  readonly customerList: Locator;

  // ============================================
  // LOCATORS - Customer Create/Edit Form
  // ============================================
  readonly customerFirstNameInput: Locator;
  readonly customerLastNameInput: Locator;
  readonly emailInput: Locator;
  readonly noteInput: Locator;
  readonly isActiveCheckbox: Locator;

  // ============================================
  // LOCATORS - Customer Details Page
  // ============================================
  readonly manageAddressesButton: Locator;
  readonly viewAllOrdersButton: Locator;
  readonly ordersTable: Locator;
  readonly customerStatsCard: Locator;

  // ============================================
  // LOCATORS - Primary Address Section (Create)
  // ============================================
  readonly addressFirstNameInput: Locator;
  readonly addressLastNameInput: Locator;
  readonly companyNameInput: Locator;
  readonly phoneInput: Locator;
  readonly streetAddress1Input: Locator;
  readonly streetAddress2Input: Locator;
  readonly cityInput: Locator;
  readonly postalCodeInput: Locator;
  readonly countrySelect: Locator;
  readonly countryAreaInput: Locator;

  // ============================================
  // LOCATORS - Address Management Page
  // ============================================
  readonly addAddressButton: Locator;
  readonly addressCard: Locator;
  readonly addressCardMenu: Locator;
  readonly editAddressMenuItem: Locator;
  readonly deleteAddressMenuItem: Locator;
  readonly setDefaultShippingMenuItem: Locator;

  // ============================================
  // LOCATORS - Address Dialog
  // ============================================
  readonly addressDialog: Locator;
  readonly addressDialogSubmitButton: Locator;

  // ============================================
  // LOCATORS - Delete Dialogs
  // ============================================
  readonly deleteDialog: Locator;
  readonly deleteAddressDialog: Locator;
  readonly confirmDeleteButton: Locator;
  readonly cancelDeleteButton: Locator;

  // ============================================
  // LOCATORS - Common Actions
  // ============================================
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly ignoreButton: Locator;
  readonly deleteButtonInSavebar: Locator;
  readonly backButton: Locator;

  // ============================================
  // LOCATORS - Notifications
  // ============================================
  readonly successNotification: Locator;
  readonly errorNotification: Locator;

  constructor(page: Page) {
    super(page);
    this.page = page;

    // ============================================
    // INITIALIZE - Customers List Page
    // ============================================
    this.createCustomerButton = page.getByTestId("create-customer");
    this.searchInput = page.getByPlaceholder(/Search customers/i);
    this.bulkDeleteButton = page.getByTestId("bulk-delete-button");
    this.customersDataGrid = page.getByTestId("datagrid");
    this.dataGridCanvas = page.locator('[data-testid="data-grid-canvas"]');
    this.customerList = page.locator('div[data-test-id="list"]');

    // ============================================
    // INITIALIZE - Customer Form
    // ============================================
    this.customerFirstNameInput = page.getByTestId("customer-first-name").locator("input");
    this.customerLastNameInput = page.getByTestId("customer-last-name").locator("input");
    this.emailInput = page.getByTestId("customer-email").locator("input");
    this.noteInput = page.getByTestId("customer-note").locator("textarea[name='note']");
    this.isActiveCheckbox = page.getByTestId("customer-active-checkbox");

    // ============================================
    // INITIALIZE - Customer Details Page
    // ============================================
    this.manageAddressesButton = page.getByTestId("manage-addresses");
    this.viewAllOrdersButton = page.getByRole("button", { name: /View all orders/i });
    this.ordersTable = page.locator("table").first();
    this.customerStatsCard = page.getByText(/Historia del cliente/i).locator("..");

    // ============================================
    // INITIALIZE - Primary Address Section
    // ============================================
    this.addressFirstNameInput = page.locator('[name="firstName"]').last();
    this.addressLastNameInput = page.locator('[name="lastName"]').last();
    this.companyNameInput = page.locator('[name="companyName"]');
    this.phoneInput = page.locator('[name="phone"]');
    this.streetAddress1Input = page.locator('[name="streetAddress1"]');
    this.streetAddress2Input = page.locator('[name="streetAddress2"]');
    this.cityInput = page.locator('[name="city"]');
    this.postalCodeInput = page.locator('[name="postalCode"]');
    this.countrySelect = page.locator('[name="country"]');
    this.countryAreaInput = page.locator('[name="countryArea"]');

    // ============================================
    // INITIALIZE - Address Management Page
    // ============================================
    this.addAddressButton = page.getByRole("button", { name: /Añadir dirección/i });
    this.addressCard = page.getByTestId("address-card");
    this.addressCardMenu = page.locator('[data-test-id="address-card"]').getByRole("button").first();
    this.editAddressMenuItem = page.getByTestId("edit-address");
    this.deleteAddressMenuItem = page.getByTestId("delete-address");
    this.setDefaultShippingMenuItem = page.getByTestId("set-default-shipping-address");

    // ============================================
    // INITIALIZE - Address Dialog
    // ============================================
    this.addressDialog = page.locator('[role="dialog"]');
    this.addressDialogSubmitButton = this.addressDialog.getByTestId("submit");

    // ============================================
    // INITIALIZE - Delete Dialogs
    // ============================================
    this.deleteDialog = page.locator('[role="dialog"]');
    this.deleteAddressDialog = page.locator('[data-test-id="delete-address-dialog-content"]').locator("..");
    this.confirmDeleteButton = page.locator('[role="dialog"]').getByRole("button", { name: /Borrar|Delete|Confirm/i });
    this.cancelDeleteButton = page.locator('[role="dialog"]').getByRole("button", { name: /Cancel|Atrás/i });

    // ============================================
    // INITIALIZE - Common Actions
    // ============================================
    this.saveButton = page.getByTestId("button-bar-confirm");
    this.cancelButton = page.getByTestId("button-bar-cancel");
    this.ignoreButton = page.getByTestId("ignore-changes")
    this.deleteButtonInSavebar = page.getByTestId("button-bar-delete");
    this.backButton = page.getByRole("button", { name: /Back/i });

    // ============================================
    // INITIALIZE - Notifications
    // ============================================
    this.successNotification = page.locator('[data-test-type="success"]');
    this.errorNotification = page.locator('[data-test-type="error"]');
  }

  // ============================================
  // NAVIGATION METHODS
  // ============================================

  async goto() {
    await this.page.goto(URL_LIST.customers);
    await this.customerList.waitFor({ state: "visible" });
  }

  async gotoCreateCustomer() {
    await this.goto();
    await this.clickCreateCustomer();
  }

  async gotoCustomerDetails(customerId: string) {
    await this.page.goto(`/customers/${customerId}`);
    await this.page.waitForLoadState("networkidle");
  }

  async gotoCustomerAddresses(customerId: string) {
    await this.page.goto(`/customers/${customerId}/addresses`);
    await this.page.waitForLoadState("networkidle");
  }

  async clickCreateCustomer() {
    await this.createCustomerButton.click();
    await this.page.waitForURL("**/customers/add");
  }

  async clickCustomerRow(customerEmail: string) {
    await this.page.waitForLoadState("networkidle");
    
    const canvas = this.dataGridCanvas;
    await canvas.waitFor({ state: "visible", timeout: 5000 });
    
    const targetCell = this.page
      .locator('[role="gridcell"][aria-colindex="2"]')
      .filter({ hasText: customerEmail })
      .first();
    
    await expect(targetCell).toHaveText(customerEmail, { timeout: 5000 });
    
    const cellId = await targetCell.getAttribute('id');
    
    if (!cellId) {
      throw new Error(`Could not find cell ID for "${customerEmail}"`);
    }
    
    const rowIndex = parseInt(cellId.split('-').pop() || '0');
    
    const headerHeight = 41;
    const rowHeight = 40;
    const clickY = headerHeight + (rowIndex * rowHeight) + (rowHeight / 2);
    const clickX = 300;
    
    await canvas.click({
      position: { x: clickX, y: clickY }
    });
    
    await this.page.waitForURL("**/customers/**", { timeout: 10000 });
  }

  // ============================================
  // CUSTOMER LIST METHODS
  // ============================================

  async searchCustomer(query: string) {
    await this.searchInput.fill(query);
    await this.page.waitForTimeout(1000);
  }

  async getCustomerCount(): Promise<number> {
    await this.page.waitForLoadState("networkidle");
    const rows = this.page.locator('[role="row"]').filter({ hasText: /.+/ });
    return await rows.count() - 1;
  }

  async isCustomerInList(customerEmail: string): Promise<boolean> {
    const count = await this.page.locator(`text="${customerEmail}"`).count();
    return count > 0;
  }

  async selectFirstCustomer() {
    await this.clickGridCell(0, 0);
  }

  async clickBulkDelete() {
    await this.bulkDeleteButton.click();
  }

  // ============================================
  // CUSTOMER FORM METHODS
  // ============================================

  async fillCustomerFirstName(firstName: string) {
    await this.customerFirstNameInput.clear();
    await this.customerFirstNameInput.fill(firstName);
  }

  async fillCustomerLastName(lastName: string) {
    await this.customerLastNameInput.clear();
    await this.customerLastNameInput.fill(lastName);
  }

  async fillEmail(email: string) {
    await this.emailInput.clear();
    await this.emailInput.fill(email);
  }

  async fillNote(note: string) {
    await this.noteInput.clear();
    await this.noteInput.fill(note);
  }

  async toggleActiveStatus() {
    await this.isActiveCheckbox.click();
  }

  async getEmailValue(): Promise<string> {
    return (await this.emailInput.inputValue()) || "";
  }

  // ============================================
  // PRIMARY ADDRESS METHODS (CREATE PAGE)
  // ============================================

  async fillPrimaryAddress(address: {
    firstName?: string;
    lastName?: string;
    companyName?: string;
    phone?: string;
    streetAddress1?: string;
    streetAddress2?: string;
    city?: string;
    postalCode?: string;
    country?: string;
    countryArea?: string;
  }) {
    if (address.firstName) {
      await this.addressFirstNameInput.fill(address.firstName);
    }
    if (address.lastName) {
      await this.addressLastNameInput.fill(address.lastName);
    }
    if (address.companyName) {
      await this.companyNameInput.fill(address.companyName);
    }
    if (address.phone) {
      await this.phoneInput.fill(address.phone);
    }
    if (address.streetAddress1) {
      await this.streetAddress1Input.fill(address.streetAddress1);
    }
    if (address.streetAddress2) {
      await this.streetAddress2Input.fill(address.streetAddress2);
    }
    if (address.city) {
      await this.cityInput.fill(address.city);
    }
    if (address.postalCode) {
      await this.postalCodeInput.fill(address.postalCode);
    }
    if (address.countryArea) {
      await this.countryAreaInput.fill(address.countryArea);
    }
  }

  // ============================================
  // ADDRESS MANAGEMENT METHODS
  // ============================================

  async clickManageAddresses() {
    await this.manageAddressesButton.click();
    await this.page.waitForURL("**/addresses");
  }

  async clickAddAddress() {
    await this.addAddressButton.click();
    await this.addressDialog.waitFor({ state: "visible" });
  }

  async getAddressCount(): Promise<number> {
    return await this.addressCard.count();
  }

  async openAddressMenu(addressIndex: number = 0) {
    const cards = await this.addressCard.all();
    if (cards[addressIndex]) {
      await cards[addressIndex].getByRole("button").first().click();
      await this.page.waitForTimeout(500);
    }
  }

  async clickEditAddress(addressIndex: number = 0) {
    await this.openAddressMenu(addressIndex);
    await this.editAddressMenuItem.click();
    await this.addressDialog.waitFor({ state: "visible" });
  }

  async clickDeleteAddress(addressIndex: number = 0) {
    await this.openAddressMenu(addressIndex);
    await this.deleteAddressMenuItem.click();
    await this.deleteDialog.waitFor({ state: "visible" });
  }

  async clickSetDefaultShipping(addressIndex: number = 0) {
    await this.openAddressMenu(addressIndex);
    await this.setDefaultShippingMenuItem.click();
  }

  async fillAddressInDialog(address: {
    firstName?: string;
    lastName?: string;
    companyName?: string;
    phone?: string;
    streetAddress1?: string;
    streetAddress2?: string;
    city?: string;
    country?: string;
    countryArea?: string;
    postalCode?: string;
  }) {
    if (address.firstName) {
      await this.addressDialog.locator('[name="firstName"]').fill(address.firstName);
    }
    if (address.lastName) {
      await this.addressDialog.locator('[name="lastName"]').fill(address.lastName);
    }
    if (address.companyName) {
      await this.addressDialog.locator('[name="companyName"]').fill(address.companyName);
    }
    if (address.phone) {
      await this.addressDialog.locator('[name="phone"]').fill(address.phone);
    }
    if (address.streetAddress1) {
      await this.addressDialog.locator('[name="streetAddress1"]').fill(address.streetAddress1);
    }
    if (address.streetAddress2) {
      await this.addressDialog.locator('[name="streetAddress2"]').fill(address.streetAddress2);
    }
    if (address.city) {
      await this.addressDialog.locator('[name="city"]').fill(address.city);
    }
    if (address.country) {
      const countrySelect = this.page.getByTestId("address-edit-country-select-field");
      await countrySelect.click();
      await countrySelect.clear();
      await countrySelect.fill(address.country);
      await this.page.getByTestId("select-option").getByText(address.country).click();
      await this.page.waitForTimeout(1000);
      if (address.countryArea) {
        const countryAreaSelect = this.page.getByTestId("address-edit-country-area-field");
        await countryAreaSelect.click();
        await countryAreaSelect.clear();
        await countryAreaSelect.fill(address.countryArea);
        await this.page.getByTestId("select-option").getByText(address.countryArea).click();
      }
    }
    if (address.postalCode) {
      await this.addressDialog.locator('[name="postalCode"]').fill(address.postalCode);
    }
  }

  async submitAddressDialog() {
    await this.addressDialogSubmitButton.click();
  }

  // ============================================
  // DELETE METHODS
  // ============================================

  async waitForDeleteDialog() {
    await this.deleteDialog.waitFor({ state: "visible" });
  }

  async confirmDelete() {
    await this.confirmDeleteButton.click();
  }

  async cancelDelete() {
    await this.cancelDeleteButton.click();
  }

  async deleteCustomer() {
    await this.deleteButtonInSavebar.click();
    await this.waitForDeleteDialog();
    await this.confirmDelete();
  }

  // ============================================
  // FORM ACTIONS
  // ============================================

  async clickSave() {
    await this.saveButton.click();
  }

  async clickCancel() {
    await this.cancelButton.click();
  }

  async clickIgnoreButton() {
    await this.ignoreButton.click();
  }

  async saveAndWaitForResponse() {
    await Promise.all([
      this.page.waitForResponse((resp) => resp.url().includes("graphql")),
      this.clickSave(),
    ]);
  }

  // ============================================
  // NOTIFICATIONS
  // ============================================

  async waitForSuccessNotification() {
    await this.successNotification.waitFor({ state: "visible", timeout: 10000 });
  }

  async waitForErrorNotification() {
    await this.errorNotification.waitFor({ state: "visible", timeout: 10000 });
  }

  // ============================================
  // COMPLETE WORKFLOWS
  // ============================================

  async createCustomer(data: {
    firstName: string;
    lastName: string;
    email: string;
    note?: string;
    address?: {
      firstName?: string;
      lastName?: string;
      companyName?: string;
      phone?: string;
      streetAddress1?: string;
      streetAddress2?: string;
      city?: string;
      postalCode?: string;
      country?: string;
      countryArea?: string;
    };
  }) {
    await this.fillCustomerFirstName(data.firstName);
    await this.fillCustomerLastName(data.lastName);
    await this.fillEmail(data.email);

    if (data.note) {
      await this.fillNote(data.note);
    }

    if (data.address) {
      await this.fillPrimaryAddress(data.address);
    }

    await this.saveAndWaitForResponse();
  }

  async updateCustomer(data: Partial<{
    firstName: string;
    lastName: string;
    email: string;
    note: string;
    isActive: boolean;
  }>) {
    if (data.firstName !== undefined) {
      await this.fillCustomerFirstName(data.firstName);
    }

    if (data.lastName !== undefined) {
      await this.fillCustomerLastName(data.lastName);
    }

    if (data.email !== undefined) {
      await this.fillEmail(data.email);
    }

    if (data.note !== undefined) {
      await this.fillNote(data.note);
    }

    await this.saveAndWaitForResponse();
  }

  async addAddress(address: {
    firstName: string;
    lastName: string;
    streetAddress1: string;
    city: string;
    country: string;
    countryArea: string;
    postalCode: string;
    phone?: string;
  }) {
    await this.clickAddAddress();
    await this.fillAddressInDialog(address);
    await this.submitAddressDialog();
  }

  // ============================================
  // ASSERTION HELPERS
  // ============================================

  async expectCustomerNotToExist(customerEmail: string) {
    await expect(this.page.locator(`text="${customerEmail}"`).first()).not.toBeVisible();
  }

  async expectErrorMessage() {
    await expect(this.errorNotification).toBeVisible();
  }

  async awaitTimeout(ms: number) {
    await this.page.waitForTimeout(ms);
  }

  /**
   * Versión que usa la tabla de accesibilidad dentro del canvas
   * Esta tabla está en el DOM pero no es visible - usada para a11y
   */
  async clickListRowBasedOnContainingTextCustomer(searchText: string, col = 1) {
    await this.searchAndFindRowIndexes(searchText);
    await this.waitForGrid();
    const rowsToCheck = [0];
    await this.checkGridCellTextAndClick(col, rowsToCheck, [searchText]);
  }
}