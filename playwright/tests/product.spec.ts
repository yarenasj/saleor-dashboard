import { test } from "utils/testWithPermission";
import { expect } from "@playwright/test";
import { ProductPage } from "@pages/productPage";
import { ProductCreatePage } from "@pages/dialogs/productCreatePage";
import { ProductDetailsPage } from "@pages/productDetailsPage";
import { ProductVariantPage } from "@pages/productVariantPage";
import { ProductImagePage } from "@pages/productImagePage";
import { getTestProductData, PRODUCTS } from "@data/e2eTestData";

// Instanciamos todos los Page Objects como variables globales.
let productPage: ProductPage;
let productCreatePage: ProductCreatePage;
let productDetailsPage: ProductDetailsPage;
let productVariantPage: ProductVariantPage;
let productImagePage: ProductImagePage;

// Configuración de permisos, igual que el resto de la suite.
test.use({ permissionName: "admin" });

// Instancia de los page objects para cada test
test.beforeEach(({ page }) => {
  productPage = new ProductPage(page);
  productCreatePage = new ProductCreatePage(page);
  productDetailsPage = new ProductDetailsPage(page);
  productVariantPage = new ProductVariantPage(page);
  productImagePage = new ProductImagePage(page);
});

// --- DATA DE PRUEBA ---
const testProduct = getTestProductData();

// --- TESTS ---

test("SALEOR_PRODUCTS_1 - Listar productos y cambiar entre vistas", async () => {
  await productPage.gotoListView();

  // Espera el botón de crear producto (mejor indicador de que cargó la página)
  await expect(productPage.addProductButton).toBeVisible();

  // Valida existencia de algún producto o la presencia del botón para cambiar de vista
  await expect(productPage.switchToTileViewButton).toBeVisible();

  await productPage.switchToTileView();
  await expect(productPage.tileViewContainer).toBeVisible();

  await productPage.switchToGridView();
  await expect(productPage.switchToTileViewButton).toBeVisible();
});

test("SALEOR_PRODUCTS_2 - Crear un producto simple", async () => {
  await createProduct();
  await expect(productDetailsPage.nameField).toHaveValue(testProduct.name);
});

test("SALEOR_PRODUCTS_3 - Editar nombre del producto", async () => {
  await productPage.gotoExistingProductPage(testProduct.id);

  const nuevoNombre = testProduct.name + " Modificado";
  await productDetailsPage.setName(nuevoNombre);
  await productDetailsPage.clickSave();
  await productDetailsPage.expectSuccessBanner();

  await expect(productDetailsPage.nameField).toHaveValue(nuevoNombre);
  testProduct.name = nuevoNombre;
});

test("SALEOR_PRODUCTS_4 - Subir imagen al producto", async () => {
  await productPage.gotoExistingProductPage(testProduct.id);

  await productDetailsPage.clickUploadMediaButton();
  await productImagePage.uploadImage("beer.avif");
  await productDetailsPage.productImage.waitFor({ state: "visible" });
  await productDetailsPage.clickSave();
  await productDetailsPage.expectSuccessBanner();
});

test("SALEOR_PRODUCTS_5 - Eliminar producto desde el detalle", async () => {
  const productId = await createProduct();
  await productPage.gotoExistingProductPage(productId);

  await productDetailsPage.deleteProduct();
  await productDetailsPage.deleteProductDialog.clickDeleteButton();
  await productPage.expectSuccessBanner();
});

test("SALEOR_PRODUCTS_6 - Bulk delete de productos", async () => {
  // (Asume que los productos ya existen, si no, crea fixture)
  await createProduct(PRODUCTS.productsToBeBulkDeleted.names[0], "Single product type");
  await productPage.gotoProductListPage(
    "?0%5Bs0.productType%5D=single-product-type&asc=false&sort=date",
  );
  await productPage.checkListRowsBasedOnContainingText(PRODUCTS.productsToBeBulkDeleted.names);

  await productPage.clickBulkDeleteGridRowsButton();
  await productPage.clickBulkDeleteButton();
  await productPage.deleteProductDialog.clickDeleteButton();
  await productPage.expectSuccessBanner();
});

async function createProduct(name?: string, type?: string) {
  await productPage.gotoListView();
  await productPage.clickAddProductButton();

  await productCreatePage.pickProductType(type ?? testProduct.type);
  await productCreatePage.clickConfirmProductType();
  await productCreatePage.selectCategory();
  await productCreatePage.setName(name ?? testProduct.name);

  await productCreatePage.setSKU(testProduct.sku);
  await productCreatePage.setPrice("1500");
  await productCreatePage.setChannelAvailability();
  await productCreatePage.clickSave();
  await productCreatePage.expectSuccessBanner();

  const currentUrl = productCreatePage.page.url();
  console.log(currentUrl);
  const urlObject = new URL(currentUrl);
  const pathSegments = urlObject.pathname.split("/");
  return pathSegments.filter(Boolean).pop() || "test";
}
