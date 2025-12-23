import { URL_LIST } from "@data/url";
import type { Page, Locator } from "@playwright/test";
import { BasePage } from "./basePage";
import { DeleteDialog } from "./dialogs/deleteDialog";

export class ProductPage extends BasePage {
  readonly page: Page;
  readonly addProductButton: Locator;
  readonly tileViewContainer: Locator;
  readonly switchToTileViewButton: Locator;
  readonly switchToGridViewButton: Locator;
  readonly deleteProductDialog: DeleteDialog;

  constructor(page: Page) {
    super(page);
    this.page = page;
    this.addProductButton = page.getByTestId("add-product");
    this.tileViewContainer = page.getByTestId("tile-view");
    this.switchToTileViewButton = page.getByTestId("tile-view-button");
    this.switchToGridViewButton = page.getByTestId("datagrid-view-button");
    this.deleteProductDialog = new DeleteDialog(page);
  }

  async gotoListView() {
    await this.page.goto("/products/");
    await this.addProductButton.waitFor({ state: "visible" });
  }

  async gotoExistingProductPage(productId: string) {
      const existingProductUrl = `${URL_LIST.products}${productId}`;
  
      console.log(`Navigating to existing product: ${existingProductUrl}`);
      await this.page.goto(existingProductUrl);
      await this.waitForDOMToFullyLoad();
      await this.pageHeader.waitFor({ state: "visible", timeout: 50000 });
    }

  async switchToTileView() {
    await this.switchToTileViewButton.click();
    await this.tileViewContainer.waitFor({ state: "visible" });
  }

  async switchToGridView() {
    await this.switchToGridViewButton.click();
    await this.switchToTileViewButton.waitFor({ state: "visible" }); // Indica que cambió de vista
  }

  async clickAddProductButton() {
    await this.addProductButton.click();
  }

  async searchProduct(name: string) {
    await this.page.getByPlaceholder("Search Products...").fill(name);
    // Debounce/búsqueda, espera la fila resultado
    await this.page.waitForSelector(`[data-test-id^='product-tile-'], [role="row"] >> text=${name}`, {
      timeout: 5000,
    });
  }

  productRowByName(name: string) {
    return this.page.locator(`[data-test-id^='product-tile-'], [role="row"] >> text=${name}`);
  }

  async openProductDetailByName(name: string) {
    // Haz click sobre el producto en grid o tile view
    const row = this.productRowByName(name);
    await row.first().click();
  }

  async expectSuccessBanner() {
    await this.page.getByText(/guardado|creado|eliminado/i).waitFor({ state: "visible" });
  }

  async selectProductsByNames(names: string[]) {
    for (const name of names) {
      const row = this.productRowByName(name);
      await row.locator('[type="checkbox"]').first().check();
    }
  }

  async clickBulkDelete() {
    await this.page.getByRole("button", { name: /eliminar productos/i }).click();
  }

  async confirmBulkDeleteDialog() {
    await this.page.getByRole("button", { name: /delete|eliminar/i }).click();
  }

  async clickBulkDeleteButton() {
    await this.submitButton.click();
  }
}