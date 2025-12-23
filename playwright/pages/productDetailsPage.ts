import type { Page, Locator } from "@playwright/test";
import { DeleteDialog } from "./dialogs/deleteDialog";

export class ProductDetailsPage {
  readonly page: Page;
  readonly nameField: Locator;
  readonly deleteProductDialog: DeleteDialog;

  constructor(page: Page,
    readonly uploadProductImageButton = page.getByTestId("button-upload-image"),
    readonly productImage = page.getByTestId("product-image"),
    readonly saveButton = page.getByTestId("button-bar-confirm"),
    readonly deleteProductButton = page.getByTestId("button-bar-delete")
  ) {
    this.page = page;
    this.nameField = page.getByLabel(/nombre|name/i);
    this.deleteProductDialog = new DeleteDialog(page);
  }

  async setName(name: string) {
    await this.nameField.fill(name);
  }

  async clickSave() {
    await this.saveButton.click();
  }

  async expectSuccessBanner() {
    await this.page.getByText(/guardado|saved/i).waitFor({ state: "visible" });
  }

  async clickUploadMediaButton() {
    await this.uploadProductImageButton.click();
  }

  async goToVariantsTab() {
    await this.page.getByText(/variantes|variants/i).click();
    await this.page.getByRole("button", { name: /agregar variante|add variant/i }).waitFor();
  }

  async clickAddVariantButton() {
    await this.page.getByRole("button", { name: /agregar variante|add variant/i }).click();
  }

  async deleteProduct() {
    await this.deleteProductButton.click()
  }
}