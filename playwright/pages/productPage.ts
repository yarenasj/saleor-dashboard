import { Locator, Page, expect } from "@playwright/test";
import { BasePage } from "./basePage";

export class ProductPage extends BasePage {
  // Locators - Product List
  readonly createProductButton: Locator;
  readonly searchInput: Locator;
  readonly filterButton: Locator;
  readonly datagridViewButton: Locator;
  readonly tileViewButton: Locator;
  readonly channelFilter: Locator;

  // Locators - Product Create/Update
  readonly productNameInput: Locator;
  readonly productDescriptionEditor: Locator;
  readonly productRatingInput: Locator;
  readonly productTypeSelect: Locator;
  readonly categorySelect: Locator;
  readonly collectionsSelect: Locator;
  readonly weightInput: Locator;
  readonly skuInput: Locator;
  readonly trackInventoryCheckbox: Locator;
  readonly categoryInput: Locator;
  readonly collectionInput: Locator;
  readonly selectOption: Locator;
  readonly sellingPriceInput: Locator;

  // Locators - Product Type Picker Dialog
  readonly productTypeDialog: Locator;
  readonly productTypeDialogSelect: Locator;
  readonly dialogConfirm: Locator;
  readonly channelOption: Locator;

  // Locators - Media
  readonly uploadMediaButton: Locator;
  readonly uploadImagesOption: Locator;
  readonly mediaGallery: Locator;
  readonly mediaTile: Locator;
  readonly mediaAltTextInput: Locator;
  readonly productImage: Locator;
  readonly deleteMediaButton: Locator;

  // Locators - Channels
  readonly channelAvailabilityCard: Locator;
  readonly manageChannelsButton: Locator;
  readonly channelCheckbox: Locator;
  readonly allChannelsCheckbox: Locator;
  readonly displayedChannels: Locator;
  readonly displayedChannelsCheckboxes: Locator;

  // Locators - Variants
  readonly variantsSection: Locator;
  readonly createVariantButton: Locator;
  readonly variantRow: Locator;
  readonly variantNameInput: Locator;
  readonly variantSkuInput: Locator;
  readonly variantPriceInput: Locator;
  readonly variantStockInput: Locator;
  readonly variantEditButton: Locator;
  // Locators - Actions
  readonly saveButton: Locator;
  readonly deleteButton: Locator;
  readonly confirmDeleteButton: Locator;
  readonly cancelButton: Locator;

  // Locators - Dialogs
  readonly deleteDialog: Locator;
  readonly confirmDialog: Locator;

  // Locators - Notifications
  readonly successNotification: Locator;

  constructor(page: Page) {
    super(page);

    // Product List
    this.createProductButton = page.getByTestId("add-product");
    this.searchInput = page.getByTestId("search-input");
    this.filterButton = page.getByTestId("filters-button");
    this.datagridViewButton = page.getByTestId("datagrid-view-button");
    this.tileViewButton = page.getByTestId("tile-view-button");
    this.channelFilter = page.getByTestId("channel-filter");

    // Product Create/Update
    this.productNameInput = page.locator('input[name="name"]');
    this.productDescriptionEditor = page
      .getByTestId("rich-text-editor-description")
      .locator("[contenteditable]");
    this.productRatingInput = page.locator('input[name="rating"]');
    this.productTypeSelect = page.getByTestId("product-type");
    this.categorySelect = page.getByTestId("category");
    this.collectionsSelect = page.getByTestId("collections");
    this.weightInput = page.locator('input[name="weight"]');
    this.skuInput = page.locator('input[name="sku"]');
    this.trackInventoryCheckbox = page.locator('button[role="checkbox"]').first();
    this.categoryInput = page.getByTestId("category");
    this.collectionInput = page.getByTestId("collections");
    this.selectOption = page.locator("[data-test-id*='select-option']");
    this.sellingPriceInput = page.locator("[name*='channelListing-price']");

    // Product Type Picker Dialog
    this.productTypeDialog = page.locator('[role="dialog"]');
    this.productTypeDialogSelect = page.getByTestId("dialog-product-type");
    this.dialogConfirm = page.getByTestId("submit");
    this.channelOption = page.getByTestId("select-option");

    // Media
    this.uploadMediaButton = page.getByTestId("button-upload-image");
    this.uploadImagesOption = page.getByTestId("upload-images");
    this.mediaGallery = page.locator('[data-test-id="product-media"]');
    this.mediaTile = page.locator('[data-test-id="media-tile"]');
    this.mediaAltTextInput = page.locator('input[name="description"]');
    this.deleteMediaButton = page.getByTestId("delete-media");
    this.productImage = page.getByTestId("product-image");

    // Channels
    this.channelAvailabilityCard = page.locator('[data-test-id="channels-availability-card"]');
    this.manageChannelsButton = page.getByTestId("channels-availability-manage-button");
    this.channelCheckbox = page.locator('[data-test-id="channel-checkbox"]');
    this.allChannelsCheckbox = page.locator("[name='allChannels']");
    this.displayedChannels = page.getByTestId("channel-row");
    this.displayedChannelsCheckboxes = page.locator("[type=checkbox]");

    // Variants
    this.variantsSection = page.locator('[data-test-id="product-variants"]');
    this.createVariantButton = page.locator('[data-test-id="button-add-variant"]');
    this.variantRow = page.locator('[data-test-id="product-variant-row"]');
    this.variantNameInput = page.locator('input[name="variantName"]');
    this.variantSkuInput = page.locator('input[name="sku"]');
    this.variantPriceInput = page.locator('input[name="price"]');
    this.variantStockInput = page.getByTestId("stock-input");
    this.variantEditButton = page.getByTestId("row-action-button");

    // Actions
    this.saveButton = page.getByTestId("button-bar-confirm");
    this.deleteButton = page.getByTestId("button-bar-delete");
    this.confirmDeleteButton = page.getByTestId("button-bar-confirm");
    this.cancelButton = page.getByTestId("button-bar-cancel");

    // Dialogs
    this.deleteDialog = page.locator('[role="dialog"]');
    this.confirmDialog = page.locator('[role="dialog"]');
    this.successNotification = page.locator('[data-test-type="success"]');
  }

  // ============================================
  // NAVIGATION METHODS
  // ============================================

  async gotoProductsList() {
    await this.page.goto("/products");
    await this.waitForGrid();
  }

  async gotoExistingProductPage(productId: string) {
    await this.page.goto(`/products/${productId}`);
    await this.page.waitForLoadState("networkidle");
  }

  async gotoProductVariant(variantId: string) {
    await this.page.goto(`/products/variant/${variantId}`);
    await this.page.waitForLoadState("networkidle");
  }

  async gotoCreateVariant(productId: string) {
    await this.page.goto(`/products/${productId}/variant/add`);
    await this.page.waitForLoadState("networkidle");
  }

  async gotoProductImage(productId: string, imageId: string) {
    await this.page.goto(`/products/${productId}/image/${imageId}`);
    await this.page.waitForLoadState("networkidle");
  }

  // ============================================
  // PRODUCT LIST METHODS
  // ============================================

  async searchProductByName(productName: string) {
    await this.typeInSearchOnListView(productName);
  }

  async switchToTileView() {
    await this.tileViewButton.click();
    await this.page.waitForTimeout(1000);
  }

  async switchToDatagridView() {
    await this.datagridViewButton.click();
    await this.page.waitForTimeout(1000);
  }

  async expectTileViewActive() {
    await expect(this.page.getByTestId("tile-view")).toBeVisible({ timeout: 10000 });
  }

  async expectDatagridViewActive() {
    await expect(this.gridCanvas).toBeVisible({ timeout: 10000 });
  }

  async getProductsCount(): Promise<number> {
    await this.page.waitForLoadState("networkidle");
    await this.waitForGrid();

    const rows = await this.gridCanvas
      .locator('tr[role="row"]')
      .filter({ has: this.page.locator('td[role="gridcell"]') })
      .count();

    return rows;
  }

  async clickProductInGrid(productName: string) {
    await this.waitForGrid();

    const rowIndexes = await this.findRowIndexBasedOnText([productName]);

    if (rowIndexes.length === 0) {
      throw new Error(`No se encontró el producto: ${productName}`);
    }

    await this.clickGridCell(1, rowIndexes[0]);
    await this.page.waitForLoadState("networkidle");
  }

  async clickProductTile(productId: string) {
    await this.page.locator(`[data-test-id="product-tile-${productId}"]`).click();
    await this.page.waitForLoadState("networkidle");
  }

  // ============================================
  // PRODUCT TYPE SELECTION
  // ============================================

  async selectProductType(productTypeName: string) {
    await this.productTypeDialogSelect.click();
    await this.channelOption.filter({ hasText: productTypeName }).click();
  }

  async confirmProductTypeSelection() {
    await this.dialogConfirm.click();
    await this.page.waitForLoadState("networkidle");
  }

  // ============================================
  // PRODUCT CREATE/UPDATE METHODS
  // ============================================

  async fillProductName(name: string) {
    await this.productNameInput.clear();
    await this.productNameInput.fill(name);
  }

  async fillProductDescription(description: string) {
    // RichText editor - usar el método disponible
    await this.productDescriptionEditor.fill(description);
  }

  async fillProductRating(rating: string) {
    await this.productRatingInput.clear();
    await this.productRatingInput.fill(rating);
  }

  async fillWeight(weight: string) {
    await this.weightInput.clear();
    await this.weightInput.fill(weight);
  }

  async fillSku(sku: string) {
    await this.skuInput.clear();
    await this.skuInput.fill(sku);
  }

  async toggleTrackInventory(enable: boolean) {
    const isChecked = await this.trackInventoryCheckbox.isChecked();

    if ((enable && !isChecked) || (!enable && isChecked)) {
      await this.trackInventoryCheckbox.click();
    }
  }

  async saveProduct() {
    await this.saveButton.click();
    await this.waitForSuccessNotification();
  }

  async clickDeleteProduct() {
    await this.deleteButton.click();
    await this.deleteDialog.waitFor({ state: "visible", timeout: 5000 });
  }

  async confirmDeleteProduct() {
    await this.dialogConfirm.click();
    await this.waitForSuccessNotification();
  }

  async selectFirstCategory() {
    await this.categoryInput.click();
    await this.selectOption.first().click();
  }

  async selectFirstCollection() {
    await this.collectionInput.click();
    await this.selectOption.first().click();
  }

  async selectOneChannelAsAvailableWhenMoreSelected(channel: string) {
    await this.manageChannelsButton.click();
    await this.clickAllChannelsCheckbox();
    await this.selectChannel(channel);
    await this.dialogConfirm.click();
  }

  async typeSellingPriceForChannel(channelName: string, sellingPriceValue = "50") {
    const channel = this.page.locator(`[data-test-id="Channel-${channelName}"]`);

    await channel.locator(this.sellingPriceInput).fill(sellingPriceValue);
  }

  // ============================================
  // MEDIA METHODS
  // ============================================

  async uploadProductImage(filePath: string) {
    const fileChooserPromise = this.page.waitForEvent("filechooser");

    await this.uploadImagesOption.click();

    const fileChooser = await fileChooserPromise;

    await fileChooser.setFiles(filePath);
    await this.page.waitForLoadState("domcontentloaded");
  }

  async clickUploadMediaButton() {
    await this.uploadMediaButton.click();
  }

  async clickMediaTile(index: number) {
    await this.mediaTile.nth(index).click();
    await this.page.waitForLoadState("networkidle");
  }

  async fillMediaAltText(altText: string) {
    await this.mediaAltTextInput.clear();
    await this.mediaAltTextInput.fill(altText);
  }

  async deleteMedia() {
    await this.productImage.hover();
    await this.deleteMediaButton.waitFor({ state: "visible", timeout: 5000 });
    await this.deleteMediaButton.click();
  }

  async expectMediaGalleryVisible() {
    await expect(this.mediaGallery).toBeVisible({ timeout: 10000 });
  }

  async getMediaCount(): Promise<number> {
    return await this.mediaTile.count();
  }

  // ============================================
  // CHANNEL METHODS
  // ============================================

  async openManageChannels() {
    await this.manageChannelsButton.click();
    await this.confirmDialog.waitFor({ state: "visible", timeout: 5000 });
  }

  async confirmChannelSelection() {
    await this.confirmDeleteButton.click();
    await this.page.waitForTimeout(1000);
  }

  async clickAllChannelsCheckbox() {
    await this.allChannelsCheckbox.click();
  }

  async selectChannel(channelName: string) {
    if (
      await this.displayedChannels
        .filter({ hasText: channelName })
        .locator(this.displayedChannelsCheckboxes)
        .isChecked()
    ) {
      return;
    }
    await this.displayedChannels
      .filter({ hasText: channelName })
      .locator(this.displayedChannelsCheckboxes)
      .click();
  }

  // ============================================
  // VARIANT METHODS
  // ============================================

  async clickCreateVariant() {
    await this.createVariantButton.click();
    await this.page.waitForLoadState("networkidle");
  }

  async clickEditVariant() {
    await this.variantEditButton.first().click();
    await this.page.waitForLoadState("networkidle");
  }

  async clickVariantRow(variantName: string) {
    await this.page.locator(`text="${variantName}"`).first().click();
    await this.page.waitForLoadState("networkidle");
  }

  async fillVariantName(name: string) {
    await this.variantNameInput.clear();
    await this.variantNameInput.fill(name);
  }

  async fillVariantSku(sku: string) {
    await this.variantSkuInput.clear();
    await this.variantSkuInput.fill(sku);
  }

  async fillVariantPrice(channelName: string, price: string) {
    const priceInput = this.page.locator(`[name="channel-${channelName}-price"]`);
    await priceInput.clear();
    await priceInput.fill(price);
  }

  async fillVariantStock(warehouseName: string, quantity: string) {
    const stockInput = this.page.locator(`[data-test-id="stock-input"]`).first();
    await stockInput.clear();
    await stockInput.fill(quantity);
  }

  async saveVariant() {
    await this.saveButton.click();
    await this.waitForSuccessNotification();
  }

  async deleteVariant() {
    await this.deleteButton.click();
    await this.deleteDialog.waitFor({ state: "visible", timeout: 5000 });
    await this.confirmDeleteButton.click();
    await this.waitForSuccessNotification();
  }

  async expectVariantsSectionVisible() {
    await expect(this.variantsSection).toBeVisible({ timeout: 10000 });
  }

  async getVariantsCount(): Promise<number> {
    return await this.variantRow.count();
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  async expectProductFormVisible() {
    await expect(this.productNameInput).toBeVisible({ timeout: 10000 });
  }

  async expectProductSaved() {
    await this.waitForSuccessNotification();
  }

  async getProductIdFromUrl(): Promise<string> {
    const url = this.page.url();
    const match = url.match(/\/products\/([^/]+)/);
    return match ? match[1] : "";
  }

  async expectPageNotToHave500Error() {
    const bodyText = await this.page.locator("body").textContent();
    expect(bodyText).not.toContain("Internal Server Error");
  }

  // ============================================
  // NOTIFICATIONS
  // ============================================

  async waitForSuccessNotification() {
    await this.successNotification.waitFor({ state: "visible", timeout: 10000 });
  }
}
