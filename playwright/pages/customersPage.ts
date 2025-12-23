import { URL_LIST } from "@data/url";
import type { Page } from "@playwright/test";
import { BasePage } from "@pages/basePage";
import { DeleteDialog } from "./dialogs/deleteDialog";

export class CustomersPage extends BasePage {
  readonly page: Page;
  readonly createButton;
  readonly emailInput;
  readonly firstNameInput;
  readonly lastNameInput;
  readonly noteInput;
  readonly saveButton;
  readonly deleteButton;
  readonly confirmDeleteButton;
  readonly manageAddressesButton;
  readonly addAddressButton;
  readonly deleteDialog: DeleteDialog;

  constructor(page: Page) {
    super(page);
    this.page = page;
    this.createButton = page.getByTestId("create-customer");
    this.emailInput = page.getByTestId("customer-email").locator("input");
    this.firstNameInput = page.getByTestId("customer-first-name").locator("input");
    this.lastNameInput = page.getByTestId("customer-last-name").locator("input");
    this.noteInput = page.getByTestId("customer-note").locator("textarea[name='note']");
    this.saveButton = page.getByTestId("button-bar-confirm");
    this.deleteButton = page.getByTestId("button-bar-delete");
    this.confirmDeleteButton = page.getByRole("button", { name: /Borrar/i });
    this.manageAddressesButton = page.getByTestId("manage-addresses");
    this.addAddressButton = page.getByTestId("add-address");
    this.deleteDialog = new DeleteDialog(page);
  }

  // -------- Flujos principales --------
  async gotoListView() {
    await this.page.goto(URL_LIST.customers);
    await this.waitForDatagridLoaderToDisappear();
  }

  async gotoCreateView() {
    await this.gotoListView();
    await this.createButton.click();
  }

  async fillCustomerForm({ firstName, lastName, email, note }: { firstName: string, lastName: string, email: string, note?: string }) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.emailInput.fill(email);
    if (note) {
      await this.noteInput.fill(note);
    }
  }

  async save() {
    await this.saveButton.click();
  }

  async assertCustomerInList(email: string) {
    await this.assertRowExistsByText(email);
  }

  async assertCustomerNotInList(email: string) {
    const indexes = await this.findRowIndexBasedOnText([email]);
    if (indexes.length > 0) {
      throw new Error(`Customer "${email}" still exists in the grid after delete.`);
    }
  }

  async clickCustomerRowByEmail(email: string) {
    await this.clickListRowBasedOnContainingText(email);
  }

  async deleteCustomerFromDetailsPage() {
    await this.deleteButton.click();
    await this.deleteDialog.clickDeleteButton();
    await this.expectSuccessBanner();
  }

  async bulkDeleteCustomersByEmails(emails: string[]) {
    await this.checkListRowsBasedOnContainingText(emails);
    await this.clickBulkDeleteGridRowsButton();
    await this.deleteDialog.clickDeleteButton();
  }

  async gotoAddressesTab() {
    await this.manageAddressesButton.click();
  }

  async clickAddAddress() {
    await this.addAddressButton.click();
  }

  async fillAddressForm({
    street = "Main St",
    city = "Test City",
    country = "Afghanistan",
    postal = "12345",
    // Puedes agregar más fields según tu formulario
  }: {
    street?: string;
    city?: string;
    country?: string;
    postal?: string;
  }) {
    await this.page.getByLabel(/Street Address 1/i).fill(street);
    await this.page.getByLabel(/^City/i).fill(city);
    await this.page.getByLabel(/Postal Code/i).fill(postal);
    await this.page.getByLabel(/^Country/i).click();
    await this.page.getByRole("option", { name: country }).click();
    // Completa más si necesitas
  }

  async saveAddress() {
    await this.page.getByTestId("submit").click();
  }

  async assertAddressInList(field: string) {
    await this.page.getByTestId("address-card").getByText(field, { exact: false }).waitFor();
  }

  async clickEditAddressByField(field: string) {
    const card = this.page.getByTestId("address-card").filter({ hasText: field }).first();
    await card.getByTestId("edit-address").click();
  }

  async clickDeleteAddressByField(field: string) {
    const card = this.page.getByTestId("address-card").filter({ hasText: field }).first();
    await card.getByTestId("delete-address").click();
  }

  async setAsDefaultShippingByField(field: string) {
    const card = this.page.getByTestId("address-card").filter({ hasText: field }).first();
    await card.getByTestId("set-default-shipping-address").click();
  }

  async confirmAddressDialog() {
    await this.page.getByTestId("submit").click();
  }
}