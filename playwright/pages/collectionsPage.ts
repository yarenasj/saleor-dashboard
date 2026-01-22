import { URL_LIST } from "@data/url";
import { BasePage } from "@pages/basePage";
import type { Page } from "@playwright/test";

export class CollectionsPage extends BasePage {
  readonly page: Page;

  constructor(
    page: Page,
    readonly createCollectionButton = page.getByTestId("create-collection"),
    readonly collectionNameInput = page.getByTestId("collection-name-input"),
    readonly saveButton = page.getByTestId("button-bar-confirm"),
    readonly deleteButton = page.getByTestId("button-bar-delete"),
    readonly addProductButton = page.getByTestId("add-product"),
  ) {
    super(page);
    this.page = page;
  }

  async gotoCollectionListView() {
    await this.page.goto(URL_LIST.collections);
  }

  async gotoExistingCollectionPage(collectionId: string) {
    const collectionUrl = URL_LIST.collections + collectionId;

    await console.log("Navigating to collection details: " + collectionUrl);
    await this.page.goto(collectionUrl);
  }

  async clickCreateCollectionButton() {
    await this.createCollectionButton.click();
  }

  async clickSaveButton() {
    await this.saveButton.click();
  }

  async clickDeleteButton() {
    await this.deleteButton.click();
  }

  async typeCollectionName(collectionName: string) {
    await this.collectionNameInput.fill(collectionName);
  }

  async typeCollectionDescription(description: string) {
    const descriptionEditor = this.page.getByTestId("rich-text-editor-description");

    await descriptionEditor.locator('[contenteditable="true"]').fill(description);
  }

  async clickAddProductButton() {
    await this.addProductButton.click();
  }

  async assignProductToCollection(productName: string) {
    await this.clickAddProductButton();
    await this.waitForDOMToFullyLoad();
    
    // Buscar el producto en el diálogo de asignación
    await this.page.getByPlaceholder("Search Products").fill(productName);
    await this.page.waitForTimeout(1000);
    
    // Seleccionar el primer producto de los resultados
    await this.page.locator('[type="checkbox"]').first().click();
    
    // Confirmar asignación
    await this.clickSubmitButton();
  }
}
