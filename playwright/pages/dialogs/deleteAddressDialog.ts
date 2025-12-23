import type { Page } from "@playwright/test";

export class DeleteAddressDialog {
  readonly page: Page;
  constructor(page: Page) {
    this.page = page;
  }
  async confirm() {
    await this.page.getByTestId("submit").click();
  }
}