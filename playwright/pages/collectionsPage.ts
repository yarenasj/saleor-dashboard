import { URL_LIST } from "@data/url";
import type { Page, Locator } from "@playwright/test";
import { BasePage } from "@pages/basePage";
import { DeleteDialog } from "./dialogs/deleteDialog";

export class CollectionsPage extends BasePage {
  readonly page: Page;
  readonly collectionsRows: Locator;
  readonly createButton: Locator;
  readonly nameInput: Locator;
  readonly saveButton: Locator;
  readonly confirmDeleteButton: Locator;
  readonly datagridLoader: Locator;
  readonly detailDeleteButton: Locator;
  readonly bulkDeleteButton: Locator;
  readonly deleteCollectionDialog: DeleteDialog;

  constructor(page: Page) {
    super(page);
    this.page = page;
    this.createButton = page.getByTestId("create-collection");
    this.collectionsRows = page.getByRole("row", { name: /collection/i }).or(page.getByTestId("collection-row")); // fallback
    this.nameInput = page.getByTestId("collection-name-input");
    this.saveButton = page.getByTestId("button-bar-confirm");
    this.confirmDeleteButton = page.getByRole("button", { name: /Borrar/i });
    this.datagridLoader = page.locator('[data-testid="data-grid-loader"]');
    this.detailDeleteButton = this.page.getByTestId("button-bar-delete");
    this.bulkDeleteButton = page.getByTestId("bulk-delete-button");
    this.deleteCollectionDialog = new DeleteDialog(page);
  }

  async gotoListView() {
    await this.page.goto(URL_LIST.collections);
    await this.waitForDatagridLoaderToDisappear();
  }

  async gotoCreateView() {
    await this.gotoListView();
    await this.createButton.click();
  }

  async gotoCollectionDetail(id: string) {
    await this.page.goto(`${URL_LIST.collections}${id}`);
    await this.waitForDatagridLoaderToDisappear();
  }

  async fillCollectionForm(params: { name: string; description?: string }) {
    await this.nameInput.fill(params.name);
    // Rellenar el rich-text si quieres (aquí podemos agregar si es necesario)
    // await this.page.getByLabel("Description").locator(".ProseMirror").fill(params.description ?? "");
  }

  async save() {
    await this.saveButton.click();
  }

  async assertCollectionInList(name: string) {
    await this.assertRowExistsByText(name);
  }

  /**
   * Assert that a collection is NOT present in the main datagrid by name.
   */
  async assertCollectionNotInList(name: string) {
    const indexes = await this.findRowIndexBasedOnText([name]);
    if (indexes.length > 0) {
      throw new Error(`Row with name "${name}" still present in grid table!`);
    }
  }

  async editCollectionName(newName: string) {
    await this.nameInput.fill(newName);
    await this.save();
    await this.expectSuccessBanner();
  }

  async deleteCollectionFromDetailsPage() {
    await this.detailDeleteButton.click();
    await this.confirmDeleteButton.click();
    await this.expectSuccessBanner();
  }

  async clickBulkDeleteButton() {
    await this.bulkDeleteButton.click();
  }
}