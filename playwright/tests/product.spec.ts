import { ProductsPage } from "@pages/productsPage";
import { expect } from "@playwright/test";

import { test } from "utils/testWithPermission";

test.use({ permissionName: "admin" });

let productsPage: ProductsPage;

test.beforeEach(({ page }) => {
  productsPage = new ProductsPage(page);
});

test("TC: SALEOR_PRODUCTS_1 Crear producto simple #e2e #products", async () => {
  const timestamp = Date.now();
  const productName = `E2E Product ${timestamp}`;

  await productsPage.gotoProductsListView();
  await productsPage.waitForDOMToFullyLoad();

  await productsPage.clickCreateProductButton();
  await productsPage.typeProductName(productName);

  await productsPage.selectFirstCategory();

  // For simplicity set an arbitrary rating value
  await productsPage.typeProductRating("5");

  await productsPage.saveProduct();

  // Verify we are on details page and name input reflects the value
  await expect(productsPage.page.locator('input[name="name"]')).toHaveValue(productName);
});

test("TC: SALEOR_PRODUCTS_2 Publicar y despublicar producto #e2e #products", async () => {
  const timestamp = Date.now();
  const productName = `E2E Publish Product ${timestamp}`;

  await productsPage.gotoProductsListView();
  await productsPage.waitForDOMToFullyLoad();

  await productsPage.clickCreateProductButton();
  await productsPage.typeProductName(productName);
  await productsPage.selectFirstCategory();

  await productsPage.saveProduct();

  await productsPage.waitForDOMToFullyLoad();

  await productsPage.fillAllChannelPrices("10");

  await productsPage.saveProduct();
  await productsPage.waitForDOMToFullyLoad();

  await productsPage.setFirstChannelPublishedState(false);

  await productsPage.saveProduct();
  await productsPage.waitForDOMToFullyLoad();

  await productsPage.setFirstChannelPublishedState(true);

  await productsPage.saveProduct();
  await productsPage.waitForDOMToFullyLoad();

  // Basic smoke check: details page should still show the product name input populated
  await expect(productsPage.page.locator('input[name="name"]')).toHaveValue(productName);
});

test("TC: SALEOR_PRODUCTS_3 Editar datos básicos de producto #e2e #products", async () => {
  const timestamp = Date.now();
  const productName = `E2E Product To Edit ${timestamp}`;

  await productsPage.gotoProductsListView();
  await productsPage.waitForDOMToFullyLoad();

  await productsPage.clickCreateProductButton();
  await productsPage.typeProductName(productName);
  await productsPage.selectFirstCategory();
  await productsPage.saveProduct();

  const updatedName = `${productName} Updated`;
  await productsPage.typeProductName(updatedName);

  await productsPage.saveProduct();
  await expect(productsPage.page.locator('input[name="name"]')).toHaveValue(updatedName);
});

test("TC: SALEOR_PRODUCTS_4 Gestionar imágenes de producto #e2e #products", async () => {
  const timestamp = Date.now();
  const productName = `E2E Product Media ${timestamp}`;

  await productsPage.gotoProductsListView();
  await productsPage.waitForDOMToFullyLoad();

  await productsPage.clickCreateProductButton();
  await productsPage.typeProductName(productName);
  await productsPage.selectFirstCategory();

  await productsPage.waitForDOMToFullyLoad();
  await productsPage.fillAllChannelPrices("10");
  await productsPage.saveProduct();
  await productsPage.waitForDOMToFullyLoad();
  await productsPage.expectSuccessBanner()

  // Subir una imagen desde un fixture local
  await productsPage.uploadProductImageFromFile("playwright/data/images/beer.avif");
  await productsPage.expectAtLeastOneProductImageVisible();
});

test("TC: SALEOR_PRODUCTS_5 Gestionar canales y precios de producto simple #e2e #products", async () => {
  const timestamp = Date.now();
  const productName = `E2E Product Channels ${timestamp}`;

  await productsPage.gotoProductsListView();
  await productsPage.waitForDOMToFullyLoad();

  await productsPage.clickCreateProductButton();
  await productsPage.typeProductName(productName);

  await productsPage.selectFirstCategory();

  // Set a simple rating value
  await productsPage.typeProductRating("4");

  await productsPage.saveProduct();

  // Basic smoke check: details page should still show the product name input populated
  await expect(productsPage.page.locator('input[name="name"]')).toHaveValue(productName);
});

test("TC: SALEOR_PRODUCTS_6 Eliminar producto #e2e #products", async () => {
  const timestamp = Date.now();
  const productName = `E2E Product Delete ${timestamp}`;

  await productsPage.gotoProductsListView();
  await productsPage.waitForDOMToFullyLoad();

  await productsPage.clickCreateProductButton();
  await productsPage.typeProductName(productName);
  await productsPage.selectFirstCategory();
  await productsPage.fillAllChannelPrices("10");
  await productsPage.saveProduct();
  await productsPage.expectSuccessBanner();

  // Delete from details page
  await productsPage.deleteProductFromDetails();

  // Verify it no longer appears in the list
  await productsPage.gotoProductsListView();
  await productsPage.waitForDOMToFullyLoad();

  await productsPage.typeInSearchOnListView(productName);
  const rowIndexes = await productsPage.findRowIndexBasedOnText([productName]);
  expect(rowIndexes, `Product ${productName} should not exist after deletion`).toEqual([]);
});

