import { URL_LIST } from "@data/url";
import { BasePage } from "@pages/basePage";
import type { Page } from "@playwright/test";

export class ChannelsPage extends BasePage {
  readonly page: Page;

  constructor(
    page: Page,
    readonly addChannelButton = page.getByTestId("add-channel"),
    readonly channelList = page.getByTestId("channel-list"),
    readonly channelRow = page.getByTestId("channel-row"),
    readonly channelNameCell = page.getByTestId("name"),
    readonly deleteChannelButton = page.getByTestId("delete-channel"),
    readonly channelNameInput = page.getByTestId("channel-name-input"),
    readonly slugNameInput = page.getByTestId("slug-name-input"),
    readonly channelCurrencySelect = page.getByTestId("channel-currency-select-input"),
    readonly countrySelectInput = page.getByTestId("country-select-input"),
    readonly deleteExpiredOrderInput = page.getByTestId("delete-expired-order-input"),
    readonly generalInformation = page.getByTestId("general-information"),
    readonly saveButton = page.getByTestId("button-bar-confirm"),
  ) {
    super(page);
    this.page = page;
  }

  async gotoChannelListView() {
    await this.page.goto(URL_LIST.channels);
  }

  async gotoExistingChannelPage(channelId: string) {
    const channelUrl = URL_LIST.channels + channelId;

    await console.log("Navigating to channel details: " + channelUrl);
    await this.page.goto(channelUrl);
  }

  async clickAddChannelButton() {
    await this.addChannelButton.click();
  }

  async clickSaveButton() {
    await this.saveButton.click();
  }

  async typeChannelName(channelName: string) {
    await this.channelNameInput.fill(channelName);
  }

  async typeSlugName(slugName: string) {
    await this.slugNameInput.fill(slugName);
  }

  async selectCurrency(currency: string) {
    await this.channelCurrencySelect.click();
    await this.page.locator('input[name="currencyCode"]').fill(currency);
    await this.page.waitForTimeout(500);
    await this.page.getByRole("option", { name: currency }).first().click();
  }

  async selectCountry(country: string) {
    await this.countrySelectInput.click();
    await this.page.locator('input[name="defaultCountry"]').fill(country);
    await this.page.waitForTimeout(500);
    await this.page.getByRole("option", { name: country }).first().click();
  }

  async typeDeleteExpiredOrderDays(days: string) {
    await this.deleteExpiredOrderInput.fill(days);
  }

  async clickDeleteChannelButton() {
    await this.deleteChannelButton.first().click();
  }

  async getChannelNameFromList(index: number = 0) {
    return await this.channelNameCell.nth(index).textContent();
  }
}
