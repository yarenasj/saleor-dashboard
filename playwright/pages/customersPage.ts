import { URL_LIST } from "@data/url";
import { BasePage } from "@pages/basePage";
import type { Page } from "@playwright/test";

export class CustomersPage extends BasePage {
  readonly page: Page;

  constructor(
    page: Page,
    readonly createCustomerButton = page.getByTestId("create-customer"),
    readonly customerFirstNameInput = page.getByTestId("customer-first-name").locator("input"),
    readonly customerLastNameInput = page.getByTestId("customer-last-name").locator("input"),
    readonly customerEmailInput = page.getByTestId("customer-email").locator("input"),
    readonly customerActiveCheckbox = page.getByTestId("customer-active-checkbox"),
    readonly manageAddressesButton = page.getByTestId("manage-addresses"),
    readonly addAddressButton = page.getByTestId("add-address"),
    readonly addressFirstNameInput = page.getByTestId("first-name-input").locator("input"),
    readonly addressLastNameInput = page.getByTestId("last-name-input").locator("input"),
    readonly addressLine1Input = page.getByTestId("address-line-1-input").locator("input"),
    readonly addressCityInput = page.getByTestId("city-input").locator("input"),
    readonly addressPostalCodeInput = page.getByTestId("zip-input").locator("input"),
    readonly addressCountrySelect = page.getByTestId("address-edit-country-select-field"),
    readonly selectOptions = page.getByTestId("select-option"),
    readonly addressCards = page.getByTestId("address-card"),
  ) {
    super(page);
    this.page = page;
  }

  async gotoCustomersListView() {
    await this.page.goto(URL_LIST.customers);
  }

  async clickCreateNewCustomerButton() {
    await this.createCustomerButton.click();
  }

  async typeCustomerFirstName(firstName: string) {
    await this.customerFirstNameInput.fill(firstName);
  }

  async typeCustomerLastName(lastName: string) {
    await this.customerLastNameInput.fill(lastName);
  }

  async typeCustomerEmail(email: string) {
    await this.customerEmailInput.fill(email);
  }

  async toggleCustomerActive() {
    await this.customerActiveCheckbox.click();
  }

  async clickManageAddressesButton() {
    await this.manageAddressesButton.click();
  }

  async clickAddAddressButton() {
    const addAddressByTestId = this.page.getByTestId("add-address");

    if ((await addAddressByTestId.count()) > 0) {
      await addAddressByTestId.click({ force: true });
    } else {
      await this.page
        .getByRole("button", { name: /Add address|Añadir dirección|Agregar dirección/i })
        .click({ force: true });
    }
  }

  async fillAddressFirstName(firstName: string) {
    await this.addressFirstNameInput.fill(firstName);
  }

  async fillAddressLastName(lastName: string) {
    await this.addressLastNameInput.fill(lastName);
  }

  async fillAddressLine1(addressLine1: string) {
    await this.addressLine1Input.fill(addressLine1);
  }

  async fillAddressCity(city: string) {
    await this.addressCityInput.fill(city);
  }

  async fillAddressPostalCode(postalCode: string) {
    await this.addressPostalCodeInput.fill(postalCode);
  }

  async selectFirstCountryInAddressForm() {
    await this.selectCountryInAddressForm("Poland");
  }

  async selectCountryInAddressForm(country: string) {
    await this.addressCountrySelect.click();
    await this.addressCountrySelect.fill(country);
    await this.selectOptions.filter({ hasText: country }).first().click();
  }

  async openFirstAddressMenu() {
    const firstCard = this.addressCards.first();

    await firstCard.getByTestId("show-more-button").click();
  }

  async clickDeleteAddressMenuItem() {
    await this.page.getByTestId("delete-address").click();
  }
}
