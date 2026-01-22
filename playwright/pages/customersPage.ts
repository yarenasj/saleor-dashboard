import { URL_LIST } from "@data/url";
import { BasePage } from "@pages/basePage";
import type { Page } from "@playwright/test";

export class CustomersPage extends BasePage {
  readonly page: Page;

  constructor(
    page: Page,
    readonly createCustomerButton = page.getByTestId("create-customer"),
    readonly customerFirstNameInput = page.getByTestId("customer-first-name"),
    readonly customerLastNameInput = page.getByTestId("customer-last-name"),
    readonly customerEmailInput = page.getByTestId("customer-email"),
    readonly customerNoteInput = page.getByTestId("customer-note"),
    readonly customerActiveCheckbox = page.getByTestId("customer-active-checkbox"),
    readonly saveButton = page.getByTestId("button-bar-confirm"),
    readonly deleteButton = page.getByTestId("button-bar-delete"),
    readonly manageAddressesButton = page.getByTestId("manage-addresses"),
    readonly addAddressButton = page.getByTestId("add-address"),
    readonly addressFirstNameInput = page.getByTestId("first-name-input"),
    readonly addressLastNameInput = page.getByTestId("last-name-input"),
    readonly addressLine1Input = page.getByTestId("address-line-1-input"),
    readonly addressCityInput = page.getByTestId("city-input"),
    readonly addressZipInput = page.getByTestId("zip-input"),
    readonly addressCountrySelect = page.getByTestId("address-edit-country-select-field"),
  ) {
    super(page);
    this.page = page;
  }

  async gotoCustomerListView() {
    await this.page.goto(URL_LIST.customers);
  }

  async gotoExistingCustomerPage(customerId: string) {
    const customerUrl = URL_LIST.customers + customerId;

    await console.log("Navigating to customer details: " + customerUrl);
    await this.page.goto(customerUrl);
  }

  async clickCreateCustomerButton() {
    await this.createCustomerButton.click();
  }

  async clickSaveButton() {
    await this.saveButton.click();
  }

  async clickDeleteButton() {
    await this.deleteButton.click();
  }

  async typeCustomerFirstName(firstName: string) {
    await this.customerFirstNameInput.locator("input").fill(firstName);
  }

  async typeCustomerLastName(lastName: string) {
    await this.customerLastNameInput.locator("input").fill(lastName);
  }

  async typeCustomerEmail(email: string) {
    await this.customerEmailInput.locator("input").fill(email);
  }

  async typeCustomerNote(note: string) {
    await this.customerNoteInput.locator("textarea").first().fill(note);
  }

  async toggleCustomerActiveCheckbox() {
    await this.customerActiveCheckbox.click();
  }

  async clickManageAddressesButton() {
    await this.manageAddressesButton.click();
  }

  async clickAddAddressButton() {
    await this.page.waitForTimeout(1000);
    await this.addAddressButton.click();
  }

  async typeAddressFirstName(firstName: string) {
    await this.addressFirstNameInput.locator("input").fill(firstName);
  }

  async typeAddressLastName(lastName: string) {
    await this.addressLastNameInput.locator("input").fill(lastName);
  }

  async typeAddressLine1(address: string) {
    await this.addressLine1Input.locator("input").fill(address);
  }

  async typeAddressCity(city: string) {
    await this.addressCityInput.locator("input").fill(city);
  }

  async typeAddressZip(zip: string) {
    await this.addressZipInput.locator("input").fill(zip);
  }

  async selectAddressCountry(country: string) {
    await this.addressCountrySelect.click();
    await this.page.waitForTimeout(500);
    await this.page.locator('input[name="country"]').fill(country);
    await this.page.waitForTimeout(1500);
    // Buscar la opción que contenga el texto del país
    const option = this.page.locator(`[role="option"]:has-text("${country}")`).first();
    await option.click();
  }
}
