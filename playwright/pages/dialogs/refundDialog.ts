import type { Page } from "@playwright/test";

export class RefundDialog {
  readonly page: Page;
  constructor(page: Page) {
    this.page = page;
  }
  async fillAmount(amount: string) {
    await this.page.getByLabel(/Amount/i).fill(amount);
  }
  async confirm() {
    await this.page.getByTestId("submit").click();
  }
}