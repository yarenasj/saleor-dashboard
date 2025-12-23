import { COLLECTIONS } from "@data/e2eTestData";
import { CollectionsPage } from "@pages/collectionsPage";
import { test } from "utils/testWithPermission";

test.use({ permissionName: "admin" });

let collectionsPage: CollectionsPage;

test.beforeEach(async ({ page }) => {
  collectionsPage = new CollectionsPage(page);
});

test("TC: SALEOR_COLLECTIONS_1 - Crear una colección #e2e #collections", async () => {
  const name = "E2E Demo Collection " + new Date().toISOString();
  await collectionsPage.gotoCreateView();
  await collectionsPage.fillCollectionForm({ name });
  await collectionsPage.save();
  await collectionsPage.expectSuccessBanner();
  await collectionsPage.gotoListView();
  await collectionsPage.assertCollectionInList(name);
});

test("TC: SALEOR_COLLECTIONS_2 - Editar colección existente #e2e #collections", async () => {
  const { name, id } = COLLECTIONS.e2eCollection;
  const newName = "E2E Collection Edited - " + new Date().toISOString();
  await collectionsPage.gotoCollectionDetail(id);
  await collectionsPage.editCollectionName(newName);
  await collectionsPage.gotoListView();
  await collectionsPage.assertCollectionInList(newName);
});

test("TC: SALEOR_COLLECTIONS_3 - Borrar una colección #e2e #collections", async () => {
  const nameToDelete = "E2E Demo Collection " + new Date().toISOString();
  await collectionsPage.gotoCreateView();
  await collectionsPage.fillCollectionForm({ name: nameToDelete });
  await collectionsPage.save();
  await collectionsPage.expectSuccessBanner();
  await collectionsPage.gotoListView();
  await collectionsPage.clickListRowBasedOnContainingText(nameToDelete);
  await collectionsPage.deleteCollectionFromDetailsPage();
  await collectionsPage.gotoListView();
  await collectionsPage.assertCollectionNotInList(nameToDelete);
});

test("TC: SALEOR_COLLECTIONS_4 - Bulk delete collections #e2e #collections", async () => {
  // Crea las colecciones necesarias para el bulk
  const names = ["Bulk 1 " + Date.now(), "Bulk 2 " + Date.now()];
  for (const name of names) {
    await collectionsPage.gotoCreateView();
    await collectionsPage.fillCollectionForm({ name });
    await collectionsPage.save();
    await collectionsPage.gotoListView();
    await collectionsPage.assertCollectionInList(name);
  }

  // Selecciona todas y borra en bulk
  await collectionsPage.gotoListView();
  await collectionsPage.checkListRowsBasedOnContainingText(names);
  await collectionsPage.clickBulkDeleteButton();
  await collectionsPage.deleteCollectionDialog.clickDeleteButton();
  await collectionsPage.expectSuccessBanner();
});
