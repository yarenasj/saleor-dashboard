import type { Page } from "@playwright/test";
import { BasePage } from "./basePage";
import { expect } from "@playwright/test";

export class AddressesListPage extends BasePage {
  constructor(
    page: Page,
    readonly addAddressButton = page.getByTestId("add-address"),
    readonly addressCard = page.getByTestId("address-card"),
    readonly showMoreMenuButton = page.getByTestId("show-more-button"),
    readonly editAddressButton = page.getByTestId("edit-address"),
    readonly deleteAddressButton = page.getByTestId("delete-address"),
    readonly savedAddress = page.getByTestId("address"),
    readonly companyName = page.getByTestId("company-name"),
    readonly addressLines = page.getByTestId("addressLines"),
    readonly postalCodeAndCity = page.getByTestId("postal-code-and-city"),
    readonly countryAreaAndCountry = page.getByTestId("country-area-and-country"),
    readonly name = page.getByTestId("name"),
    readonly phone = page.getByTestId("phone"),
  ) {
    super(page);
  }

  async clickShowMoreMenu(addressPart: string) {
    await this.addressCard
      .filter({ hasText: addressPart })
      .locator(this.showMoreMenuButton)
      .click();
  }

  async clickAddAddress() {
    await this.addAddressButton.click();
  }

  async clickDeleteAddress(field: string) {
    const card = this.page.getByTestId("address-card").filter({ hasText: field }).first();
    await card.getByTestId("delete-address").click();
  }

  async expectAddressByField(field: string) {
    await this.page.getByTestId("address-card").getByText(field, { exact: false }).waitFor();
  }

  async expectAddressNotPresent(field: string) {
    await expect(
      this.page.getByTestId("address-card").getByText(field, { exact: false }),
    ).not.toBeVisible();
  }
}
