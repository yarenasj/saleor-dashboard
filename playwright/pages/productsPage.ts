import type { Page } from "@playwright/test";
import { BasePage } from "./basePage";

export class ProductsPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async gotoProductListView() {
    await this.page.goto("/products");
  }

  async clickCreateProductButton() {
    await this.page.getByTestId("add-product").click();
  }

  async selectProductTypeInDialog() {
    // Esperar a que el diálogo esté visible
    await this.page.waitForTimeout(1500);
    
    // Buscar el input del combobox por su atributo name
    const comboboxInput = this.page.locator('input[name="productType"]');
    await comboboxInput.waitFor({ state: "visible", timeout: 10000 });
    await comboboxInput.click();
    await this.page.waitForTimeout(500);
    
    // Escribir "ju" para buscar Juice
    await comboboxInput.fill("ju");
    await this.page.waitForTimeout(1500);
    
    // Seleccionar la opción que contenga "juice" (case insensitive)
    const juiceOption = this.page.locator('[role="option"]').filter({ hasText: /juice/i }).first();
    await juiceOption.waitFor({ state: "visible", timeout: 10000 });
    await juiceOption.click();
    await this.page.waitForTimeout(500);
    
    // Confirmar selección
    const confirmButton = this.page.getByRole("button", { name: /confirm|confirmar/i });
    await confirmButton.waitFor({ state: "visible", timeout: 5000 });
    await confirmButton.click();
  }

  async typeProductName(name: string) {
    const nameInput = this.page.locator('input[name="name"]');
    await nameInput.waitFor({ state: "visible", timeout: 10000 });
    await nameInput.fill(name);
  }

  async fillProductPrices() {
    // Scroll hacia abajo para ver la sección de precios
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await this.page.waitForTimeout(500);
    
    // Llenar todos los campos de precio requeridos (price-field)
    const priceFields = this.page.locator('input[data-test-id="price-field"][required]');
    const count = await priceFields.count();
    
    for (let i = 0; i < count; i++) {
      const field = priceFields.nth(i);
      await field.waitFor({ state: "visible", timeout: 5000 });
      await field.fill("10");
    }
    
    await this.page.waitForTimeout(500);
  }

  async typeProductDescription(description: string) {
    const editor = this.page.locator('[data-testid="rich-text-editor-content"]');
    await editor.click();
    await editor.fill(description);
  }

  async clickSaveButton() {
    const saveButton = this.page.getByTestId("button-bar-confirm");
    await saveButton.waitFor({ state: "visible", timeout: 5000 });
    await saveButton.click({ force: true });
    await this.page.waitForTimeout(2000);
  }

  async clickDeleteButton() {
    const deleteButton = this.page.getByTestId("button-bar-delete");
    await deleteButton.waitFor({ state: "visible", timeout: 10000 });
    await deleteButton.click();
    await this.page.waitForTimeout(1000);
  }

  async clickSubmitButton() {
    await this.page.getByTestId("submit").click();
  }

  async clickBulkDeleteGridRowsButton() {
    const bulkDeleteButton = this.page.getByTestId("bulk-delete-button");
    await bulkDeleteButton.waitFor({ state: "visible", timeout: 10000 });
    await bulkDeleteButton.click();
    await this.page.waitForTimeout(1000);
  }

  async checkListRowsBasedOnContainingText(textArray: string[]) {
    for (const text of textArray) {
      const row = this.page.locator(`tr:has-text("${text}")`).first();
      await row.locator('input[type="checkbox"]').first().check();
    }
  }

  async selectProductType(productType: string) {
    const productTypeSelect = this.page.getByTestId("product-type");
    await productTypeSelect.click();
    await this.page.getByRole("option", { name: productType }).click();
  }

  async selectCategory(category: string) {
    const categoryInput = this.page.getByTestId("category").locator("input");
    await categoryInput.waitFor({ state: "visible", timeout: 5000 });
    await categoryInput.click();
    await categoryInput.fill(category);
    await this.page.waitForTimeout(1000);
    const option = this.page.getByRole("option", { name: new RegExp(category, "i") }).first();
    await option.waitFor({ state: "visible", timeout: 5000 });
    await option.click();
  }

  async toggleProductAvailability() {
    await this.page.getByTestId("product-availability").click();
  }

  async setProductPrice(price: string) {
    await this.page.getByTestId("price-input").locator("input").fill(price);
  }

  async setProductCostPrice(costPrice: string) {
    await this.page.getByTestId("cost-price-input").locator("input").fill(costPrice);
  }

  async addProductMedia(filePath: string) {
    const fileInput = this.page.locator('input[type="file"]');
    await fileInput.setInputFiles(filePath);
  }

  async clickManageChannelsButton() {
    await this.page.getByTestId("manage-channels-button").click();
  }

  async goToExistingProductPage(productId: string) {
    await this.page.goto(`/products/${productId}`);
  }

  async selectCollection(collection: string) {
    // Scroll hacia abajo para que el campo de colecciones sea visible
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await this.page.waitForTimeout(500);
    
    const collectionsInput = this.page.locator('input[data-test-id="collections"][name="collections"]');
    await collectionsInput.waitFor({ state: "visible", timeout: 10000 });
    await collectionsInput.click();
    await collectionsInput.fill(collection);
    await this.page.waitForTimeout(1000);
    const option = this.page.getByRole("option", { name: new RegExp(collection, "i") }).first();
    await option.waitFor({ state: "visible", timeout: 5000 });
    await option.click();
    await this.page.waitForTimeout(500);
  }

  async clickProductInGrid(productName: string) {
    const row = this.page.locator(`tr:has-text("${productName}")`).first();
    await row.waitFor({ state: "visible", timeout: 5000 });
    await row.click();
  }

  async editProductName(newName: string) {
    const nameInput = this.page.locator('input[name="name"]');
    await nameInput.waitFor({ state: "visible", timeout: 5000 });
    await nameInput.clear();
    await nameInput.fill(newName);
  }

  async uploadProductImage() {
    const uploadButton = this.page.getByTestId("button-upload-image");
    await uploadButton.waitFor({ state: "visible", timeout: 5000 });
    await uploadButton.click();
    await this.page.waitForTimeout(500);
    
    const uploadImagesOption = this.page.getByTestId("upload-images");
    await uploadImagesOption.waitFor({ state: "visible", timeout: 5000 });
    await uploadImagesOption.click();
  }

  async confirmDeleteInDialog() {
    const confirmButton = this.page.getByTestId("submit");
    await confirmButton.waitFor({ state: "visible", timeout: 5000 });
    await confirmButton.click();
    await this.page.waitForTimeout(2000);
  }

  async searchProductInList(searchTerm: string) {
    await this.typeInSearchOnListView(searchTerm);
  }

  async verifyProductInList(productName: string) {
    const row = this.page.locator(`tr:has-text("${productName}")`).first();
    await row.waitFor({ state: "visible", timeout: 5000 });
  }

  async verifyProductNotInList(productName: string) {
    const row = this.page.locator(`tr:has-text("${productName}")`).first();
    await row.waitFor({ state: "hidden", timeout: 5000 });
  }
}
