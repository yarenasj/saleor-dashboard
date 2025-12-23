import { RightSideDetailsPage } from "@pages/pageElements/rightSideDetailsSection";
import type { Page } from "@playwright/test";
import { BasePage } from "@pages/basePage";

export class ProductCreatePage extends BasePage {
  readonly page: Page;
  readonly rightSideDetailsPage: RightSideDetailsPage;

  constructor(page: Page,
    readonly promptedOptions = page.getByTestId("select-option"),
    readonly dialogProductTypeInput = page.locator("[data-test-id='dialog-product-type']"),
    readonly priceFieldInput = page.getByTestId("price-field"),
    readonly saveButton = page.getByTestId("button-bar-confirm"),
  ) {
    super(page);
    this.page = page;
    this.rightSideDetailsPage = new RightSideDetailsPage(page);
  }

  async pickProductType(typeLabel: string) {
    await this.dialogProductTypeInput.fill(typeLabel);
    await this.promptedOptions.filter({ hasText: typeLabel }).waitFor({ state: "attached" });
    await this.promptedOptions.filter({ hasText: typeLabel }).click();
  }

  async clickConfirmProductType() {
    await this.page.getByRole("button", { name: /siguiente|continuar|next|confirmar/i }).click();
  }

  async selectCategory() {
    await this.rightSideDetailsPage.selectFirstCategory();
  }

  async setName(name: string) {
    await this.page.getByLabel(/nombre|name/i).fill(name);
  }

  async setSKU(sku: string) {
    await this.page.getByTestId("sku").fill(sku);
  }

  async setPrice(price: string) {
    const priceFields = await this.priceFieldInput.all();
    for (const field of priceFields) {
      await field.fill(price);
    }
  }

  async setChannelAvailability() {
    // Si hay un canal, actívalo/publícalo
    try {
      const publishBtn = this.page.getByRole("checkbox", { name: /publicar|publish/i });
      if (await publishBtn.isVisible()) {
        await publishBtn.check();
      }
    } catch { /* puede no estar presente */ }
  }

  async clickSave() {
    await this.saveButton.click();
  }
}