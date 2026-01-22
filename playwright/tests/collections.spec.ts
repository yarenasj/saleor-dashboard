import { CollectionsPage } from "@pages/collectionsPage";
import { test } from "utils/testWithPermission";

test.use({ permissionName: "admin" });

let collectionsPage: CollectionsPage;

test.beforeEach(({ page }) => {
  collectionsPage = new CollectionsPage(page);
});

test("TC: SALEOR_COLLECTIONS_1 Crear colección básica #e2e #collections", async () => {
  await collectionsPage.gotoCollectionListView();
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.clickCreateCollectionButton();
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.typeCollectionName("E2E Test Collection");
  await collectionsPage.typeCollectionDescription("This is a test collection for E2E testing");
  await collectionsPage.clickSaveButton();
  await collectionsPage.expectSuccessBanner();
});

test("TC: SALEOR_COLLECTIONS_2 Editar nombre de colección #e2e #collections", async () => {
  // Primero crear una colección para editar
  await collectionsPage.gotoCollectionListView();
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.clickCreateCollectionButton();
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.typeCollectionName("Collection To Edit");
  await collectionsPage.typeCollectionDescription("Original description");
  await collectionsPage.clickSaveButton();
  await collectionsPage.expectSuccessBanner();

  // Ahora editar la colección
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.typeCollectionName("Updated Collection Name");
  await collectionsPage.clickSaveButton();
  await collectionsPage.expectSuccessBanner();
});

test("TC: SALEOR_COLLECTIONS_3 Eliminar colección #e2e #collections", async () => {
  // Primero crear una colección para eliminar
  await collectionsPage.gotoCollectionListView();
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.clickCreateCollectionButton();
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.typeCollectionName("Collection To Delete");
  await collectionsPage.typeCollectionDescription("This collection will be deleted");
  await collectionsPage.clickSaveButton();
  await collectionsPage.expectSuccessBanner();

  // Ahora eliminar la colección
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.clickDeleteButton();
  await collectionsPage.waitForDOMToFullyLoad();

  // Confirmar eliminación en el diálogo
  await collectionsPage.clickSubmitButton();
  await collectionsPage.expectSuccessBanner();
});

test("TC: SALEOR_COLLECTIONS_4 Eliminar colecciones en masa #e2e #collections", async () => {
  // Primero crear varias colecciones para eliminar en masa
  const collectionsToCreate = ["Bulk Delete 1", "Bulk Delete 2", "Bulk Delete 3"];

  for (const collectionName of collectionsToCreate) {
    await collectionsPage.gotoCollectionListView();
    await collectionsPage.waitForDOMToFullyLoad();
    await collectionsPage.clickCreateCollectionButton();
    await collectionsPage.waitForDOMToFullyLoad();
    await collectionsPage.typeCollectionName(collectionName);
    await collectionsPage.typeCollectionDescription(`Description for ${collectionName}`);
    await collectionsPage.clickSaveButton();
    await collectionsPage.expectSuccessBanner();
  }

  // Ahora ir a la lista y seleccionar las colecciones para eliminar en masa
  await collectionsPage.gotoCollectionListView();
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.checkListRowsBasedOnContainingText(collectionsToCreate);
  await collectionsPage.clickBulkDeleteGridRowsButton();
  await collectionsPage.waitForDOMToFullyLoad();

  // Confirmar eliminación en el diálogo
  await collectionsPage.clickSubmitButton();
  await collectionsPage.expectSuccessBanner();
});

test("TC: SALEOR_COLLECTIONS_5 Asignar producto a colección #e2e #collections", async () => {
  // Primero crear una colección
  await collectionsPage.gotoCollectionListView();
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.clickCreateCollectionButton();
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.typeCollectionName("Collection With Products");
  await collectionsPage.typeCollectionDescription("This collection will have products");
  await collectionsPage.clickSaveButton();
  await collectionsPage.expectSuccessBanner();

  // Ahora asignar un producto a la colección
  await collectionsPage.waitForDOMToFullyLoad();
  await collectionsPage.assignProductToCollection("Juice");
  await collectionsPage.expectSuccessBanner();
});
