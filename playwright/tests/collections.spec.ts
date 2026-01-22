import { CollectionsPage } from "@pages/collectionsPage";
import { expect } from "@playwright/test";

import { test } from "utils/testWithPermission";

test.use({ permissionName: "admin" });

let collectionsPage: CollectionsPage;

test.beforeEach(({ page }) => {
  collectionsPage = new CollectionsPage(page);
});

test("TC: SALEOR_COLLECTIONS_1 Crear y eliminar colección #e2e #collections", async () => {
  const uniqueSuffix = Date.now();
  const collectionName = `E2E Collection ${uniqueSuffix}`;

  await collectionsPage.gotoCollectionsListView();
  await collectionsPage.waitForDOMToFullyLoad();

  await collectionsPage.clickCreateNewCollectionButton();
  await collectionsPage.typeCollectionName(collectionName);
  await collectionsPage.clickSaveButton();
  await collectionsPage.expectSuccessBanner();

  // Verify we are on details page and name is set
  await expect(collectionsPage.collectionNameInput).toHaveValue(collectionName);

  // Delete the created collection from details page
  await collectionsPage.clickDeleteButton();
  await collectionsPage.clickSubmitButton();
  await collectionsPage.expectSuccessBanner();

  // Verify the collection no longer appears in the list
  await collectionsPage.gotoCollectionsListView();
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.typeInSearchOnListView(collectionName);

  const rowsText = await collectionsPage.page.locator("table tr").allTextContents();
  expect(rowsText.some(text => text.includes(collectionName))).toBeFalsy();
});

test("TC: SALEOR_COLLECTIONS_2 Editar colección #e2e #collections", async () => {
  const uniqueSuffix = Date.now();
  const collectionName = `E2E Collection ${uniqueSuffix}`;
  const updatedName = `${collectionName} - Updated`;

  await collectionsPage.gotoCollectionsListView();
  await collectionsPage.waitForDOMToFullyLoad();

  await collectionsPage.clickCreateNewCollectionButton();
  await collectionsPage.typeCollectionName(collectionName);
  await collectionsPage.clickSaveButton();
  await collectionsPage.expectSuccessBanner();

  // Edit name on details page
  await collectionsPage.typeCollectionName(updatedName);
  await collectionsPage.clickSaveButton();
  await collectionsPage.expectSuccessBanner();

  await expect(collectionsPage.collectionNameInput).toHaveValue(updatedName);
});

test("TC: SALEOR_COLLECTIONS_3 Agregar y eliminar productos de una colección #e2e #collections", async () => {
  const uniqueSuffix = Date.now();
  const collectionName = `E2E Collection Products ${uniqueSuffix}`;

  // Create a new collection
  await collectionsPage.gotoCollectionsListView();
  await collectionsPage.waitForDOMToFullyLoad();

  await collectionsPage.clickCreateNewCollectionButton();
  await collectionsPage.typeCollectionName(collectionName);
  await collectionsPage.clickSaveButton();
  await collectionsPage.expectSuccessBanner();

  // Initial number of products in collection
  const productRows = collectionsPage.page.getByTestId("assign-product-table-row");
  const initialCount = await productRows.count();

  // Open assign product dialog
  await collectionsPage.clickAddProductButton();
  await collectionsPage.dialog.first().waitFor({ state: "visible" });

  const firstDialogRow = collectionsPage.dialog.getByTestId("assign-product-table-row").first();
  await firstDialogRow.getByRole("checkbox").click();

  await collectionsPage.clickSubmitButton();
  await collectionsPage.expectSuccessBanner();
  await collectionsPage.dialog.first().waitFor({ state: "hidden" });

  // Verify at least one product is assigned
  const countAfterAssign = await productRows.count();
  expect(countAfterAssign).toBeGreaterThan(initialCount);

  // Remove a product using the row delete icon
  await collectionsPage.page.getByTestId("delete-icon").first().click();
  await collectionsPage.expectSuccessBanner();
});

test("TC: SALEOR_COLLECTIONS_4 Subir y eliminar imagen de fondo de la colección #e2e #collections", async () => {
  const uniqueSuffix = Date.now();
  const collectionName = `E2E Collection Image ${uniqueSuffix}`;

  await collectionsPage.gotoCollectionsListView();
  await collectionsPage.waitForDOMToFullyLoad();

  await collectionsPage.clickCreateNewCollectionButton();
  await collectionsPage.typeCollectionName(collectionName);
  await collectionsPage.clickSaveButton();
  await collectionsPage.expectSuccessBanner();

  // Upload a background image using the toolbar input
  const imagePath = "assets/images/placeholder60x60.png";

  await collectionsPage.clickUploadImageButton();
  await collectionsPage.page.setInputFiles("#fileUpload", imagePath);
  await collectionsPage.expectSuccessBanner();

  const imageTile = collectionsPage.page.getByTestId("product-image");
  await imageTile.first().waitFor({ state: "visible" });

  // Remove the background image via delete icon and confirmation dialog
  await imageTile.first().hover();
  await imageTile.first().getByTestId("delete-media").click();

  await collectionsPage.clickSubmitButton();
  await collectionsPage.expectSuccessBanner();

  await expect(imageTile).toHaveCount(0);

  // Cleanup: delete the collection
  await collectionsPage.clickDeleteButton();
  await collectionsPage.clickSubmitButton();
  await collectionsPage.expectSuccessBanner();
});

test("TC: SALEOR_COLLECTIONS_5 Eliminación masiva de colecciones #e2e #collections", async () => {
  const timestamp = Date.now();
  const baseName = `E2E Bulk Collection ${timestamp}`;
  const collectionNames = [
    `${baseName} A`,
    `${baseName} B`,
    `${baseName} C`,
  ];

  // Create multiple collections
  for (const name of collectionNames) {
    await collectionsPage.gotoCollectionsListView();
    await collectionsPage.waitForDOMToFullyLoad();

    await collectionsPage.clickCreateNewCollectionButton();
    await collectionsPage.typeCollectionName(name);
    await collectionsPage.clickSaveButton();
    await collectionsPage.expectSuccessBanner();
  }
  
  await collectionsPage.gotoCollectionsListView();
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.checkListRowsBasedOnContainingText(collectionNames);
  await collectionsPage.clickBulkDeleteGridRowsButton();
  await collectionsPage.clickSubmitButton();
  await collectionsPage.expectSuccessBanner();  await collectionsPage.gotoCollectionsListView();
  expect(
    await collectionsPage.findRowIndexBasedOnText(collectionNames),
    `Given collections: ${collectionNames} should be deleted from the list`,
  ).toEqual([]);
});
