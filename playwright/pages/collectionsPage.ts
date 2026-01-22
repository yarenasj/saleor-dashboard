import { URL_LIST } from "@data/url";
import { BasePage } from "@pages/basePage";
import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

export class CollectionsPage extends BasePage {
  readonly page: Page;

  constructor(
    page: Page,
    readonly createCollectionButton = page.getByTestId("create-collection"),
    readonly collectionNameInput = page.getByTestId("collection-name-input"),
    readonly saveButton = page.getByTestId("button-bar-confirm"),
    readonly addProductButton = page.getByTestId("add-product"),
    readonly uploadImageButton = page.getByTestId("upload-image-button"),
  ) {
    super(page);
    this.page = page;
  }

  async gotoCollectionsListView() {
    await this.page.goto(URL_LIST.collections);
  }

  async clickCreateNewCollectionButton() {
    await this.createCollectionButton.click();
  }

  async clickAddProductButton() {
    await this.addProductButton.click();
  }

  async clickUploadImageButton() {
    await this.uploadImageButton.click();
  }

  async typeCollectionName(name: string) {
    await this.collectionNameInput.fill(name);
  }

  async clickSaveButton() {
    await this.saveButton.click();
  }

  async selectCollectionsByNames(names: string[]) {
    await this.waitForGrid();

    const rows = this.gridCanvas.locator("table tbody tr");
    const rowCount = await rows.count();

    const indexesToSelect: number[] = [];

    for (let i = 0; i < rowCount; i++) {
      const text = await rows.nth(i).innerText();

      if (names.some(name => text.includes(name))) {
        indexesToSelect.push(i);
      }
    }

    for (const rowIndex of indexesToSelect) {
      await this.clickGridCell(0, rowIndex);
    }
  }

  async expectCollectionVisibleInList(name: string) {
    await this.expectGridToBeAttached();

    const rowsText = await this.page.locator("table tr").allTextContents();

    expect(rowsText.some(text => text.includes(name))).toBeTruthy();
  }

  async expectCollectionNotVisibleInList(name: string) {
    await this.expectGridToBeAttached();

    const rowsText = await this.page.locator("table tr").allTextContents();

    expect(rowsText.some(text => text.includes(name))).toBeFalsy();
  }
}
