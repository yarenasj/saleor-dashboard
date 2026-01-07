import { Locator, Page, expect } from "@playwright/test";
import { BasePage } from "./basePage";
import { URL_LIST } from "@data/url";

export class CollectionsPage extends BasePage {
  readonly page: Page;

  // ============================================
  // LOCATORS - Collections List Page
  // ============================================
  readonly createCollectionButton: Locator;
  readonly collectionsList: Locator;
  readonly collectionRow: Locator;
  readonly collectionNameCell: Locator;
  readonly searchInput: Locator;
  readonly bulkDeleteButton: Locator;

  // ============================================
  // LOCATORS - Collection Create/Edit Form
  // ============================================
  readonly collectionNameInput: Locator;
  readonly descriptionEditor: Locator;
  readonly seoTitleInput: Locator;
  readonly seoDescriptionInput: Locator;

  // ============================================
  // LOCATORS - Background Image
  // ============================================
  readonly uploadImageButton: Locator;
  readonly backgroundImageAltInput: Locator;
  readonly deleteImageButton: Locator;
  readonly imagePreview: Locator;

  // ============================================
  // LOCATORS - Channel Availability
  // ============================================
  readonly channelsAvailabilityCard: Locator;
  readonly manageChannelsButton: Locator;
  readonly channelCheckbox: Locator;

  // ============================================
  // LOCATORS - Products Section
  // ============================================
  readonly assignProductButton: Locator;
  readonly productsTable: Locator;
  readonly productRow: Locator;
  readonly unassignProductButton: Locator;
  readonly productCheckbox: Locator;
  readonly dragHandle: Locator;

  // ============================================
  // LOCATORS - Assign Product Dialog
  // ============================================
  readonly assignProductDialog: Locator;
  readonly assignProductSearch: Locator;
  readonly assignProductCheckbox: Locator;
  readonly confirmAssignButton: Locator;
  readonly cancelAssignButton: Locator;

  // ============================================
  // LOCATORS - Delete Dialogs
  // ============================================
  readonly deleteDialog: Locator;
  readonly deleteImageDialog: Locator;
  readonly unassignProductDialog: Locator;
  readonly confirmDeleteButton: Locator;
  readonly cancelDeleteButton: Locator;

  // ============================================
  // LOCATORS - Common Actions
  // ============================================
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly ignoreButton: Locator;
  readonly deleteButtonInSavebar: Locator;
  readonly backButton: Locator;

  // ============================================
  // LOCATORS - Notifications
  // ============================================
  readonly successNotification: Locator;
  readonly errorNotification: Locator;

  constructor(page: Page) {
    super(page);
    this.page = page;

    // ============================================
    // INITIALIZE - Collections List Page
    // ============================================
    this.createCollectionButton = page.getByTestId("create-collection");
    this.collectionsList = page.locator('[data-test-id*="collection"]').first();
    this.collectionRow = page.locator('[role="row"]');
    this.collectionNameCell = page.locator('[role="gridcell"]').first();
    this.searchInput = page.getByPlaceholder(/Search collections/i);
    this.bulkDeleteButton = page.getByTestId("bulk-delete-button");
    this.ignoreButton = page.getByTestId("ignore-changes");

    // ============================================
    // INITIALIZE - Collection Form
    // ============================================
    this.collectionNameInput = page.getByTestId("collection-name-input");
    this.descriptionEditor = page.getByTestId("rich-text-editor-description");
    this.seoTitleInput = page.locator('[name="seoTitle"]');
    this.seoDescriptionInput = page.locator('[name="seoDescription"]');

    // ============================================
    // INITIALIZE - Background Image
    // ============================================
    this.uploadImageButton = page.getByTestId("upload-image-button");
    this.backgroundImageAltInput = page.locator('[name="backgroundImageAlt"]');
    this.deleteImageButton = page.getByRole("button", { name: /delete/i });
    this.imagePreview = page.locator('img[alt]').first();

    // ============================================
    // INITIALIZE - Channel Availability
    // ============================================
    this.channelsAvailabilityCard = page.getByText(/Disponibilidad/i).locator("..");
    this.manageChannelsButton = page.getByRole("button", { name: /Gestionar/i });
    this.channelCheckbox = page.locator('[role="dialog"]').locator('[type="checkbox"]');

    // ============================================
    // INITIALIZE - Products Section
    // ============================================
    this.assignProductButton = page.getByTestId("add-product");
    this.productsTable = page.getByTestId("assign-product-table-row").first().locator("..");
    this.productRow = page.getByTestId("assign-product-table-row");
    this.unassignProductButton = page.getByTestId("delete-icon");
    this.productCheckbox = this.productRow.locator('[type="checkbox"]');
    this.dragHandle = page.locator('svg').filter({ hasText: /drag/i });

    // ============================================
    // INITIALIZE - Assign Product Dialog
    // ============================================
    this.assignProductDialog = page.locator('[role="dialog"]');
    this.assignProductSearch = this.assignProductDialog.locator('input[type="text"]');
    this.assignProductCheckbox = this.assignProductDialog.locator('[type="checkbox"]');
    this.confirmAssignButton = page.getByRole("button", { name: /Confirm/i });
    this.cancelAssignButton = page.getByRole("button", { name: /Atrás/i });

    // ============================================
    // INITIALIZE - Delete Dialogs
    // ============================================
    this.deleteDialog = page.locator('[role="dialog"]');
    this.deleteImageDialog = page.locator('[role="dialog"]');
    this.unassignProductDialog = page.locator('[role="dialog"]');
    this.confirmDeleteButton = page.locator('[role="dialog"]').getByRole("button", { name: /Borrar|Confirm/i });
    this.cancelDeleteButton = page.locator('[role="dialog"]').getByRole("button", { name: /Atrás/i });

    // ============================================
    // INITIALIZE - Common Actions
    // ============================================
    this.saveButton = page.getByTestId("button-bar-confirm");
    this.cancelButton = page.getByTestId("button-bar-cancel");
    this.deleteButtonInSavebar = page.getByTestId("button-bar-delete");
    this.backButton = page.getByRole("button", { name: /Back/i });

    // ============================================
    // INITIALIZE - Notifications
    // ============================================
    this.successNotification = page.locator('[data-test-type="success"]');
    this.errorNotification = page.locator('[data-test-type="error"]');
  }

  // ============================================
  // NAVIGATION METHODS
  // ============================================

  async goto() {
    await this.page.goto(URL_LIST.collections);
  }

  async gotoCreateCollection() {
    await this.goto();
    await this.clickCreateCollection();
  }

  async gotoCollectionDetails(collectionId: string) {
    await this.page.goto(`/collections/${collectionId}`);
    await this.page.waitForLoadState("networkidle");
  }

  async clickCreateCollection() {
    await this.createCollectionButton.click();
    await this.page.waitForURL("**/collections/add");
  }

async clickCollectionRow(collectionName: string) {
  await this.page.waitForLoadState("networkidle");
  
  // Esperar a que el canvas esté visible
  const canvas = this.page.getByTestId("data-grid-canvas");
  await canvas.waitFor({ state: "visible", timeout: 5000 });
  
  // Buscar la celda que contiene el nombre de la colección
  // Las celdas de nombres están en aria-colindex="1"
  const targetCell = this.page
    .locator('[role="gridcell"][aria-colindex="1"]')
    .filter({ hasText: collectionName })
    .first();
  
  // Verificar que la celda existe
  await expect(targetCell).toHaveText(collectionName, { timeout: 5000 });
  
  // Obtener el ID de la celda (ej: "glide-cell-1-3")
  const cellId = await targetCell.getAttribute('id');
  
  if (!cellId) {
    throw new Error(`Could not find cell ID for "${collectionName}"`);
  }
  
  // Extraer el índice de la fila del ID (ej: "glide-cell-1-3" -> 3)
  const rowIndex = parseInt(cellId.split('-').pop() || '0');
  
  // Calcular posición en el canvas
  const headerHeight = 41;
  const rowHeight = 40;
  const clickY = headerHeight + (rowIndex * rowHeight) + (rowHeight / 2);
  const clickX = 200; // Columna de nombres
  
  // Hacer clic en el canvas
  await canvas.click({
    position: { x: clickX, y: clickY }
  });
  
  // Esperar navegación
  await this.page.waitForURL("**/collections/**", { timeout: 10000 });
}

  // ============================================
  // COLLECTION LIST METHODS
  // ============================================

  async searchCollection(query: string) {
    await this.searchInput.fill(query);
    await this.page.waitForTimeout(500);
  }

  async getCollectionCount(): Promise<number> {
    await this.page.waitForLoadState("networkidle");
    const rows = this.page.locator('[role="row"]').filter({ hasText: /.+/ });
    return await rows.count() - 1; // Exclude header row
  }

  async isCollectionInList(collectionName: string): Promise<boolean> {
    const count = await this.page.locator(`text="${collectionName}"`).count();
    return count > 0;
  }

  async selectFirstCollection() {
    await this.clickGridCell(0,0);
  }

  async clickBulkDelete() {
    await this.bulkDeleteButton.click();
  }

  // ============================================
  // COLLECTION FORM METHODS
  // ============================================

  async fillCollectionName(name: string) {
    await this.collectionNameInput.clear();
    await this.collectionNameInput.fill(name);
  }

  async fillDescription(description: string) {
    // Rich text editor - usar el approach más simple
    await this.descriptionEditor
      .locator('[contenteditable="true"]')
      .fill(description);
  }

  async getCollectionNameValue(): Promise<string> {
    return (await this.collectionNameInput.inputValue()) || "";
  }

  // ============================================
  // BACKGROUND IMAGE METHODS
  // ============================================

  async uploadBackgroundImage(filePath: string) {
    const fileInput = this.page.locator('input[type="file"]');
    await fileInput.setInputFiles(filePath);
    await this.page.waitForTimeout(1000);
  }

  async clickUploadImageButton() {
    await this.uploadImageButton.click();
  }

  async fillImageAlt(alt: string) {
    await this.backgroundImageAltInput.clear();
    await this.backgroundImageAltInput.fill(alt);
  }

  async deleteImage() {
    await this.deleteImageButton.first().click();
  }

  async isImageVisible(): Promise<boolean> {
    return await this.imagePreview.isVisible();
  }

  // ============================================
  // CHANNEL AVAILABILITY METHODS
  // ============================================

  async openChannelsModal() {
    await this.manageChannelsButton.click();
    await this.page.waitForTimeout(500);
  }

  async selectChannel(channelName: string) {
    const channelRow = this.page
      .locator('[role="dialog"]')
      .locator(`text="${channelName}"`).locator("..");
    
    const checkbox = channelRow.locator('[type="checkbox"]');
    await checkbox.click();
  }

  async confirmChannelSelection() {
    await this.page.locator('[role="dialog"]').getByRole("button", { name: /Confirm/i }).click();
    await this.page.waitForTimeout(500);
  }

  // ============================================
  // PRODUCTS METHODS
  // ============================================

  async clickAssignProduct() {
    await this.assignProductButton.click();
    await this.assignProductDialog.waitFor({ state: "visible" });
  }

  async searchProductInDialog(productName: string) {
    await this.assignProductSearch.fill(productName);
    await this.page.waitForTimeout(700);
  }

  async selectProductInDialog(productName: string) {
    const productRow = this.assignProductDialog
      .locator(`text="${productName}"`)
      .locator("..");
    
    const checkbox = productRow.locator('[type="checkbox"]').first();
    await checkbox.click();
  }

  async confirmProductAssignment() {
    await this.confirmAssignButton.click();
    await this.page.waitForTimeout(500);
  }

  async assignProduct(productName: string) {
    await this.clickAssignProduct();
    await this.searchProductInDialog(productName);
    await this.selectProductInDialog(productName);
    await this.confirmProductAssignment();
  }

  async getProductsCount(): Promise<number> {
    return await this.productRow.count();
  }

  async unassignProduct(productName: string) {
    const row = this.productRow.filter({ hasText: productName });
    await row.locator('[data-test-id="delete-icon"]').click();
  }

  async selectProductCheckbox(productName: string) {
    const row = this.productRow.filter({ hasText: productName });
    await row.locator('[type="checkbox"]').click();
  }

  async bulkUnassignProducts() {
    await this.page.getByRole("button", { name: /Unassign/i }).click();
  }

  // ============================================
  // DELETE METHODS
  // ============================================

  async waitForDeleteDialog() {
    await this.deleteDialog.waitFor({ state: "visible" });
  }

  async confirmDelete() {
    await this.confirmDeleteButton.click();
  }

  async cancelDelete() {
    await this.cancelDeleteButton.click();
  }

  async deleteCollection() {
    await this.deleteButtonInSavebar.click();
    await this.waitForDeleteDialog();
    await this.confirmDelete();
  }

  // ============================================
  // FORM ACTIONS
  // ============================================

  async clickSave() {
    await this.saveButton.click();
  }

  async clickCancel() {
    await this.cancelButton.click();
  }

  async saveAndWaitForResponse() {
    await Promise.all([
      this.page.waitForResponse((resp) => resp.url().includes("graphql")),
      this.clickSave(),
    ]);
  }

  // ============================================
  // NOTIFICATIONS
  // ============================================

  async waitForSuccessNotification() {
    await this.successNotification.waitFor({ state: "visible", timeout: 10000 });
  }

  async waitForErrorNotification() {
    await this.errorNotification.waitFor({ state: "visible", timeout: 10000 });
  }

  // ============================================
  // COMPLETE WORKFLOWS
  // ============================================

  async createCollection(data: {
    name: string;
    description?: string;
    channels?: string[];
    products?: string[];
  }) {
    await this.fillCollectionName(data.name);

    if (data.description) {
      await this.fillDescription(data.description);
    }

    if (data.channels && data.channels.length > 0) {
      await this.openChannelsModal();
      for (const channel of data.channels) {
        await this.selectChannel(channel);
      }
      await this.confirmChannelSelection();
    }

    await this.saveAndWaitForResponse();

    if (data.products && data.products.length > 0) {
      for (const product of data.products) {
        await this.assignProduct(product);
      }
      await this.saveAndWaitForResponse();
    }
  }

  async updateCollection(data: Partial<{
    name: string;
    description: string;
    imageAlt: string;
  }>) {
    if (data.name !== undefined) {
      await this.fillCollectionName(data.name);
    }

    if (data.description !== undefined) {
      await this.fillDescription(data.description);
    }

    if (data.imageAlt !== undefined) {
      await this.fillImageAlt(data.imageAlt);
    }

    await this.saveAndWaitForResponse();
  }

  // ============================================
  // ASSERTION HELPERS
  // ============================================

  async expectCollectionNotToExist(collectionName: string) {
    await expect(this.page.locator(`text="${collectionName}"`).first()).not.toBeVisible();
  }

  async expectErrorMessage() {
    await expect(this.errorNotification).toBeVisible();
  }
}