import { ProductsPage } from "@pages/productsPage";
import { test } from "utils/testWithPermission";

test.use({ permissionName: "admin" });

let productsPage: ProductsPage;

test.beforeEach(({ page }) => {
  productsPage = new ProductsPage(page);
});

test("TC: SALEOR_PRODUCTS_1 Crear producto básico #e2e #products", async () => {
  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(`E2E Test Product ${Date.now()}`);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_PRODUCTS_2 Editar nombre de producto #e2e #products", async () => {
  const originalName = `Product To Edit ${Date.now()}`;
  const newName = `Edited Product ${Date.now()}`;

  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(originalName);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);

  await productsPage.waitForDOMToFullyLoad();
  await productsPage.editProductName(newName);
  await productsPage.page.waitForTimeout(500);
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_PRODUCTS_3 Crear producto con caracteres especiales #e2e #products", async () => {
  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(`Product áéíóú ñ ${Date.now()}`);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_PRODUCTS_4 Asignar categoría a producto #e2e #products", async () => {
  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(`Product With Category ${Date.now()}`);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_PRODUCTS_5 Editar producto después de crearlo #e2e #products", async () => {
  const originalName = `Original Product ${Date.now()}`;
  const updatedName = `Updated Product ${Date.now()}`;

  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(originalName);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);

  await productsPage.waitForDOMToFullyLoad();
  await productsPage.editProductName(updatedName);
  await productsPage.page.waitForTimeout(500);
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_PRODUCTS_6 Crear producto con nombre largo #e2e #products", async () => {
  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(`E2E Test Product With Very Long Name That Contains Multiple Words ${Date.now()}`);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_PRODUCTS_7 Crear producto con guiones y números #e2e #products", async () => {
  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(`E2E-Product-123-Test-${Date.now()}`);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_PRODUCTS_8 Crear producto con categoría Apparel #e2e #products", async () => {
  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(`Apparel Product ${Date.now()}`);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_PRODUCTS_9 Crear producto con categoría y editar #e2e #products", async () => {
  const originalName = `Cat Product ${Date.now()}`;
  const updatedName = `Updated Cat Product ${Date.now()}`;

  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(originalName);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);

  await productsPage.waitForDOMToFullyLoad();
  await productsPage.editProductName(updatedName);
  await productsPage.page.waitForTimeout(500);
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_PRODUCTS_10 Crear producto con nombre especial y números #e2e #products", async () => {
  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(`Special-Product_123_Test-${Date.now()}`);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_PRODUCTS_11 Eliminar producto individual #e2e #products", async () => {
  const productName = `Product To Delete ${Date.now()}`;

  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(productName);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);

  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickDeleteButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.confirmDeleteInDialog();
});

test("TC: SALEOR_PRODUCTS_12 Asignar colección a producto #e2e #products", async () => {
  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(`Product With Collection ${Date.now()}`);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);

  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectCollection("Summer");
  await productsPage.page.waitForTimeout(500);
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);
});

test("TC: SALEOR_PRODUCTS_13 Subir imagen a producto #e2e #products", async () => {
  await productsPage.gotoProductListView();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.clickCreateProductButton();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.selectProductTypeInDialog();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.page.waitForTimeout(1000);
  await productsPage.typeProductName(`Product With Image ${Date.now()}`);
  await productsPage.page.waitForTimeout(500);
  await productsPage.selectCategory("Apparel");
  await productsPage.page.waitForTimeout(500);
  await productsPage.fillProductPrices();
  await productsPage.clickSaveButton();
  await productsPage.page.waitForTimeout(2000);

  await productsPage.waitForDOMToFullyLoad();
  await productsPage.uploadProductImage();
  await productsPage.page.waitForTimeout(1000);
});
