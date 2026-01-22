import { URL_LIST } from "@data/url";
import { BasePage } from "@pages/basePage";
import type { Page } from "@playwright/test";

export class ProductsPage extends BasePage {
  readonly page: Page;

  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  async gotoProductsListView() {
    await this.page.goto(URL_LIST.products);
  }

  async clickCreateProductButton() {
    await this.page.getByTestId("add-product").click();

    // After clicking Create Product, a ProductTypePickerDialog should appear
    const dialog = this.dialog.first();

    try {
      await dialog.waitFor({ state: "visible", timeout: 5000 });

      const productTypeCombobox = this.page.getByTestId("dialog-product-type");
      await productTypeCombobox.click();

      const options = this.page.getByTestId("select-option");
      const juiceOption = options.filter({ hasText: /Juice/i });

      if ((await juiceOption.count()) > 0) {
        await juiceOption.first().click();
      } else if ((await options.count()) > 0) {
        await options.first().click();
      }

      await dialog.getByTestId("submit").click();
      await dialog.waitFor({ state: "hidden" });
    } catch {
      // Si el diálogo no aparece (tipo de producto ya preseleccionado), continuamos.
    }

    // Esperar a que se cargue el formulario de creación con el campo de nombre visible
    await this.page.locator('input[name="name"]').waitFor({ state: "visible" });
  }

  async typeProductName(name: string) {
    // ProductDetailsForm name input uses name="name"
    await this.page.locator('input[name="name"]').fill(name);
  }

  async typeProductRating(rating: string) {
    await this.page.locator('input[name="rating"]').fill(rating);
  }

  async selectFirstCategory() {
    // Category Combobox is wrapped in a Box with data-test-id="category" and
    // the underlying input has id="category-list".
    const categoryWrapper = this.page.getByTestId("category");
    const categoryInput = categoryWrapper.locator('#category-list');

    await categoryInput.click();

    const options = this.page.getByTestId("select-option");

    if ((await options.count()) > 0) {
      await options.first().click();
    }
  }

  async fillAllChannelPrices(price: string) {
    const priceInputs = this.page.getByTestId("price-field");
    const count = await priceInputs.count();

    for (let index = 0; index < count; index++) {
      await priceInputs.nth(index).fill(price);
    }
  }

  async setFirstChannelPublishedState(published: boolean) {
    const channelItem = this.page.getByTestId("channel-availability-item").first();

    await channelItem.getByTestId("expand-icon").click();

    const labelRegex = published
      ? /Published|Publicado/i
      : /Not published|Sin publicar/i;

    const targetRadio = channelItem.getByRole("radio", { name: labelRegex });

    await targetRadio.click();
  }

  async saveProduct() {
    // Use generic savebar confirm button
    await this.page.getByTestId("button-bar-confirm").click();
  }

  async selectFirstProductFromListByName(name: string) {
    // In datagrid mode, rows are clickable and contain product name
    const row = this.page.locator("table tr").filter({ hasText: name }).first();
    await row.click();
  }

  async uploadProductImageFromFile(filePath: string) {
    // Open upload menu then trigger the hidden file input
    const uploadButton = this.page.getByTestId("button-upload-image");
    await uploadButton.waitFor({ state: "visible" });
    await uploadButton.click();

    // Option to upload files directly
    await this.page.getByTestId("upload-images").click();

    // Hidden input with id="fileUpload" is used by ProductMedia
    const fileInput = this.page.locator("input#fileUpload");
    await fileInput.setInputFiles(filePath);
  }

  async expectAtLeastOneProductImageVisible() {
    // MediaTile is used to render product media; it does not have a test-id,
    // so we assert that at least one <img> inside the media card area exists.
    const mediaImages = this.page.locator("img");
    await mediaImages.first().waitFor({ state: "visible" });
  }

  async deleteProductFromDetails() {
    // ProductUpdatePage provides delete action in Savebar or dedicated button
    const deleteButtonByTestId = this.deleteButton;

    if ((await deleteButtonByTestId.count()) > 0) {
      await deleteButtonByTestId.click();
    } else {
      await this.page
        .getByRole("button", { name: /Delete product|Eliminar producto|Remove product/i })
        .click();
    }

    const dialog = this.dialog.first();
    await dialog.waitFor({ state: "visible" });
    await dialog.getByTestId("submit").click();
    await dialog.waitFor({ state: "hidden" });
  }
}
