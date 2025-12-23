import type { Page } from "@playwright/test";

export class FulfillDialog {
  readonly page: Page;
  readonly confirmButton;
  constructor(page: Page) {
    this.page = page;
    this.confirmButton = page.getByTestId("submit");
  }
  async confirm() {
    await this.confirmButton.click();
  }
}