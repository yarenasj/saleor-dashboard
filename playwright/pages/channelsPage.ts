import { URL_LIST } from "@data/url";
import { DeleteDialog } from "@dialogs/deleteDialog";
import { BasePage } from "@pages/basePage";
import type { Page } from "@playwright/test";

export class ChannelsPage extends BasePage {
  readonly page: Page;
  readonly deleteDialog: DeleteDialog;

  constructor(
    page: Page,
    readonly addChannelButton = page.getByTestId("add-channel"),
    readonly channelNameInput = page.getByTestId("channel-name-input"),
    readonly channelSlugInput = page.getByTestId("slug-name-input"),
    readonly currencySelect = page.getByTestId("channel-currency-select-input"),
    readonly countrySelect = page.getByTestId("country-select-input"),
    readonly saveButton = page.getByTestId("button-bar-confirm"),
  ) {
    super(page);
    this.page = page;
    this.deleteDialog = new DeleteDialog(page);
  }

  async gotoChannelsListView() {
    await this.page.goto(URL_LIST.channels);
  }

  async clickCreateNewChannelButton() {
    await this.addChannelButton.click();
  }

  async typeChannelName(name: string) {
    await this.channelNameInput.fill(name);
  }

  async typeChannelSlug(slug: string) {
    await this.channelSlugInput.fill(slug);
  }

  async selectCurrency(code: string) {
    await this.currencySelect.click();

    await this.page.getByRole("option", { name: new RegExp(code, "i") }).first().click();
  }

  async selectDefaultCountry(countryName: string) {
    await this.countrySelect.click();

    await this.page.getByRole("option", { name: new RegExp(countryName, "i") }).first().click();
  }

  async clickSaveButton() {
    await this.saveButton.click();
  }

  async openDeleteDialogForChannel(channelName: string) {
    const row = this.page.getByTestId("channel-row").filter({ hasText: channelName }).first();

    await row.getByTestId("delete-channel").click();
  }

  async openChannelDetailsFromList(channelName: string) {
    const row = this.page.getByTestId("channel-row").filter({ hasText: channelName }).first();

    await row.click();
  }

  async toggleChannelStatus() {
    await this.page.getByTestId("channel-status-toggle").click();
  }

  async expectChannelStatusLabel(expected: "Active" | "Inactive") {
    await this.page.getByText(expected, { exact: true }).waitFor({ state: "visible" });
  }

  async expectChannelVisibleInList(channelName: string) {
    const row = this.page.getByTestId("channel-row").filter({ hasText: channelName });

    await row.first().waitFor({ state: "visible" });
  }

  async expectChannelNotVisibleInList(channelName: string) {
    const row = this.page.getByTestId("channel-row").filter({ hasText: channelName });

    await row.first().waitFor({ state: "detached" });
  }
}
