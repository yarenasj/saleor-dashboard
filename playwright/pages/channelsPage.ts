import { URL_LIST } from "@data/url";
import type { Page, Locator } from "@playwright/test";
import { BasePage } from "@pages/basePage";

export class ChannelsPage extends BasePage {
  readonly page: Page;
  readonly addChannelButton: Locator;
  readonly channelRows: Locator;
  readonly deleteChannelButton: Locator;
  readonly deleteDialogConfirmButton: Locator;
  readonly nameInput: Locator;
  readonly slugInput: Locator;
  readonly currencyCombobox: Locator;
  readonly countryCombobox: Locator;
  readonly allowUnpaidCheckbox: Locator;
  readonly autoCompleteCheckoutsCheckbox: Locator;
  readonly markAsPaidCheckbox: Locator;
  readonly transactionStrategyCheckbox: Locator;
  readonly deleteExpiredOrderInput: Locator;
  readonly saveButton: Locator;
  readonly statusToggle: Locator;

  constructor(page: Page) {
    super(page);
    this.page = page;
    this.addChannelButton = page.getByTestId("add-channel");
    this.channelRows = page.getByTestId("channel-row");
    this.deleteChannelButton = page.getByTestId("delete-channel");
    this.deleteDialogConfirmButton = page.getByTestId("submit");
    this.nameInput = page.getByTestId("channel-name-input");
    this.slugInput = page.getByTestId("slug-name-input");
    this.currencyCombobox = page.getByTestId("channel-currency-select-input");
    this.countryCombobox = page.getByTestId("country-select-input");
    this.allowUnpaidCheckbox = page.getByTestId("allow-unpaid-orders-checkbox");
    this.autoCompleteCheckoutsCheckbox = page.getByTestId("automatically-complete-checkouts-checkbox");
    this.markAsPaidCheckbox = page.getByTestId("order-settings-mark-as-paid");
    this.transactionStrategyCheckbox = page.getByTestId("default-transaction-strategy-checkbox");
    this.deleteExpiredOrderInput = page.getByTestId("delete-expired-order-input");
    this.saveButton = page.getByTestId("button-bar-confirm");
    this.statusToggle = page.getByRole("button", { name: /Activar|Desactivar/i });
  }

  async gotoListView() {
    await this.page.goto(URL_LIST.channels);
    await this.waitForDatagridLoaderToDisappear();
  }

  async gotoCreateView() {
    await this.gotoListView();
    await this.addChannelButton.click();
  }

  async gotoChannelDetail(id: string) {
    await this.page.goto(`${URL_LIST.channels}${id}`);
    await this.waitForDatagridLoaderToDisappear();
  }

  async fillChannelForm(params: {
    name: string;
    slug: string;
    currency?: string;
    country?: string;
    allowUnpaid?: boolean;
    autoCompleteCheckouts?: boolean;
    markAsPaid?: boolean;
    transactionStrategy?: boolean;
    deleteExpiredOrder?: string | number;
  }) {
    await this.nameInput.fill(params.name);
    await this.slugInput.fill(params.slug);

    if (params.currency) {
      await this.currencyCombobox.click();
      await this.page.getByRole("option", { name: params.currency }).click();
    }
    if (params.country) {
      await this.countryCombobox.click();
      await this.page.getByRole("option", { name: params.country }).click();
    }
    if (params.allowUnpaid !== undefined) {
      if ((await this.allowUnpaidCheckbox.isChecked()) !== params.allowUnpaid) {
        await this.allowUnpaidCheckbox.click();
      }
    }
    if (params.autoCompleteCheckouts !== undefined) {
      if ((await this.autoCompleteCheckoutsCheckbox.isChecked()) !== params.autoCompleteCheckouts) {
        await this.autoCompleteCheckoutsCheckbox.click();
      }
    }
    if (params.markAsPaid !== undefined) {
      if ((await this.markAsPaidCheckbox.isChecked()) !== params.markAsPaid) {
        await this.markAsPaidCheckbox.click();
      }
    }
    if (params.transactionStrategy !== undefined) {
      if ((await this.transactionStrategyCheckbox.isChecked()) !== params.transactionStrategy) {
        await this.transactionStrategyCheckbox.click();
      }
    }
    if (params.deleteExpiredOrder !== undefined) {
      await this.deleteExpiredOrderInput.fill(String(params.deleteExpiredOrder));
    }
  }

  async save() {
    await this.saveButton.click();
  }

  async expectSuccessBanner() {
    await super.expectSuccessBanner();
  }

  async assertChannelInList(name: string) {
    await this.channelRows.getByText(name).waitFor({ state: "visible", timeout: 5000 });
  }

  async clickChannelRowByName(name: string) {
    await this.channelRows.filter({ hasText: name }).first().click();
    await this.page.waitForLoadState("domcontentloaded");
  }

  async editChannelSlug(slug: string) {
    await this.slugInput.fill(slug);
    await this.saveButton.click();
    await this.expectSuccessBanner();
  }

  async deleteChannelByName(name: string) {
    const row = this.channelRows.filter({ hasText: name }).first();
    await row.getByTestId("delete-channel").click();
    await this.deleteDialogConfirmButton.click();
    await this.expectSuccessBanner();
  }

  async toggleChannelStatus() {
    await this.statusToggle.click();
  }
}