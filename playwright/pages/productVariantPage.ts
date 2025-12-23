import type { Page } from "@playwright/test";

export class ProductVariantPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async fillVariantName(name: string) {
    await this.page.getByLabel(/nombre.*variante|variant name/i).fill(name);
  }

  async setSKU(sku: string) {
    await this.page.getByLabel(/sku/i).fill(sku);
  }

  async clickSave() {
    await this.page.getByRole("button", { name: /guardar|save/i }).click();
  }

  async expectSuccessBanner() {
    await this.page.getByText(/guardado|saved|success|éxito/i).waitFor({ state: "visible" });
  }

  async deleteVariant() {
    await this.page.getByRole("button", { name: /eliminar variante|delete variant/i }).click();
    await this.page.getByRole("button", { name: /eliminar|delete/i }).click();
  }
}
