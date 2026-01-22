import { CustomersPage } from "@pages/customersPage";
import { expect } from "@playwright/test";

import { test } from "utils/testWithPermission";

test.use({ permissionName: "admin" });

let customersPage: CustomersPage;

test.beforeEach(({ page }) => {
  customersPage = new CustomersPage(page);
});

test("TC: SALEOR_CUSTOMERS_1 Crear y eliminar cliente #e2e #customer", async () => {
  const uniqueSuffix = Date.now();
  const firstName = `E2E Nombre ${uniqueSuffix}`;
  const lastName = `E2E Apellido ${uniqueSuffix}`;
  const email = `e2e.customer.${uniqueSuffix}@example.com`;

  await customersPage.gotoCustomersListView();
  await customersPage.waitForDOMToFullyLoad();

  await customersPage.clickCreateNewCustomerButton();
  await customersPage.typeCustomerFirstName(firstName);
  await customersPage.typeCustomerLastName(lastName);
  await customersPage.typeCustomerEmail(email);
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();

  // Verify we are on details page and fields are set
  await expect(customersPage.customerFirstNameInput).toHaveValue(firstName);
  await expect(customersPage.customerLastNameInput).toHaveValue(lastName);
  await expect(customersPage.customerEmailInput).toHaveValue(email);

  // Delete the created customer from details page
  await customersPage.clickDeleteButton();
  await customersPage.dialog.getByTestId("submit").click();
  await customersPage.expectSuccessBanner();

  // Verify the customer no longer appears in the list
  await customersPage.gotoCustomersListView();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.typeInSearchOnListView(email);

  const rowIndexes = await customersPage.findRowIndexBasedOnText([email]);
  expect(
    rowIndexes,
    `El cliente con email ${email} no debería existir en la lista después de ser eliminado`,
  ).toEqual([]);
});

test("TC: SALEOR_CUSTOMERS_2 Editar cliente #e2e #customer", async () => {
  const uniqueSuffix = Date.now();
  const firstName = `E2E Nombre ${uniqueSuffix}`;
  const lastName = `E2E Apellido ${uniqueSuffix}`;
  const email = `e2e.customer.${uniqueSuffix}@example.com`;

  const updatedFirstName = `${firstName} Actualizado`;
  const updatedLastName = `${lastName} Actualizado`;
  const updatedEmail = `updated.${email}`;

  await customersPage.gotoCustomersListView();
  await customersPage.waitForDOMToFullyLoad();

  await customersPage.clickCreateNewCustomerButton();
  await customersPage.typeCustomerFirstName(firstName);
  await customersPage.typeCustomerLastName(lastName);
  await customersPage.typeCustomerEmail(email);
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();

  // Edit fields on details page
  await customersPage.typeCustomerFirstName(updatedFirstName);
  await customersPage.typeCustomerLastName(updatedLastName);
  await customersPage.typeCustomerEmail(updatedEmail);
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();

  await expect(customersPage.customerFirstNameInput).toHaveValue(updatedFirstName);
  await expect(customersPage.customerLastNameInput).toHaveValue(updatedLastName);
  await expect(customersPage.customerEmailInput).toHaveValue(updatedEmail);

  // Cleanup: delete the updated customer
  await customersPage.clickDeleteButton();
  await customersPage.dialog.getByTestId("submit").click();
  await customersPage.expectSuccessBanner();
});

test("TC: SALEOR_CUSTOMERS_3 Cambiar estado del cliente #e2e #customer", async () => {
  const uniqueSuffix = Date.now();
  const firstName = `E2E Nombre ${uniqueSuffix}`;
  const lastName = `E2E Apellido ${uniqueSuffix}`;
  const email = `e2e.customer.${uniqueSuffix}@example.com`;

  await customersPage.gotoCustomersListView();
  await customersPage.waitForDOMToFullyLoad();

  await customersPage.clickCreateNewCustomerButton();
  await customersPage.typeCustomerFirstName(firstName);
  await customersPage.typeCustomerLastName(lastName);
  await customersPage.typeCustomerEmail(email);
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();

  const activeCheckbox = customersPage.customerActiveCheckbox;
  const initiallyActive = await activeCheckbox.isChecked();

  // Toggle active state and save
  await customersPage.toggleCustomerActive();
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();

  if (initiallyActive) {
    await expect(activeCheckbox).not.toBeChecked();
  } else {
    await expect(activeCheckbox).toBeChecked();
  }

  // Cleanup: delete the customer
  await customersPage.clickDeleteButton();
  await customersPage.dialog.getByTestId("submit").click();
  await customersPage.expectSuccessBanner();
});

test("TC: SALEOR_CUSTOMERS_4 Eliminación masiva de clientes #e2e #customer", async () => {
  const timestamp = Date.now();
  const baseName = `E2E Cliente Bulk ${timestamp}`;

  const customersData = [0, 1, 2].map(index => {
    const firstName = `${baseName} Nombre ${index}`;
    const lastName = `${baseName} Apellido ${index}`;
    const email = `e2e.bulk.customer.${timestamp}.${index}@example.com`;

    return { firstName, lastName, email };
  });

  // Create multiple customers
  for (const customer of customersData) {
    await customersPage.gotoCustomersListView();
    await customersPage.waitForDOMToFullyLoad();

    await customersPage.clickCreateNewCustomerButton();
    await customersPage.typeCustomerFirstName(customer.firstName);
    await customersPage.typeCustomerLastName(customer.lastName);
    await customersPage.typeCustomerEmail(customer.email);
    await customersPage.clickSaveButton();
    await customersPage.expectSuccessBanner();
  }

  const emails = customersData.map(customer => customer.email);

  // Narrow list to just created customers using the common base in email
  await customersPage.gotoCustomersListView();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.typeInSearchOnListView(`${timestamp}`);

  // Select created customers and trigger bulk delete
  const rowIndexes = await customersPage.findRowIndexBasedOnText(emails);
  for (const rowIndex of rowIndexes) {
    await customersPage.clickGridCell(0, rowIndex);
  }
  await customersPage.clickBulkDeleteGridRowsButton();
  await customersPage.dialog.getByTestId("submit").click();
  await customersPage.expectSuccessBanner();

  // Verify deleted customers no longer exist in the list
  await customersPage.gotoCustomersListView();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.typeInSearchOnListView(`${timestamp}`);

  const remainingRows = await customersPage.findRowIndexBasedOnText(emails);
  expect(
    remainingRows,
    `Given customers with emails: ${emails.join(", ")} should be deleted from the list`,
  ).toEqual([]);
});

test("TC: SALEOR_CUSTOMERS_5 Agregar y eliminar dirección de cliente #e2e #customer", async () => {
  const uniqueSuffix = Date.now();
  const firstName = `E2E Nombre ${uniqueSuffix}`;
  const lastName = `E2E Apellido ${uniqueSuffix}`;
  const email = `e2e.customer.address.${uniqueSuffix}@example.com`;

  await customersPage.gotoCustomersListView();
  await customersPage.waitForDOMToFullyLoad();

  // Crear cliente base
  await customersPage.clickCreateNewCustomerButton();
  await customersPage.typeCustomerFirstName(firstName);
  await customersPage.typeCustomerLastName(lastName);
  await customersPage.typeCustomerEmail(email);
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();

  // Ir a gestionar direcciones
  await customersPage.clickManageAddressesButton();
  await customersPage.waitForDOMToFullyLoad();

  // Agregar nueva dirección
  await customersPage.clickAddAddressButton();

  const addressFirstName = `Direccion Nombre ${uniqueSuffix}`;
  const addressLastName = `Direccion Apellido ${uniqueSuffix}`;
  const addressLine1 = `Calle de prueba ${uniqueSuffix}`;
  const addressCity = "Ciudad E2E";
  const addressPostalCode = "00-000";

  await customersPage.fillAddressFirstName(addressFirstName);
  await customersPage.fillAddressLastName(addressLastName);
  await customersPage.fillAddressLine1(addressLine1);
  await customersPage.fillAddressCity(addressCity);
  await customersPage.fillAddressPostalCode(addressPostalCode);
  await customersPage.selectFirstCountryInAddressForm();

  // Guardar dirección: el diálogo se cierra sin mostrar banner de éxito
  await customersPage.dialog.getByTestId("submit").click();

  // Verificar que al menos una tarjeta de dirección exista
  await expect(customersPage.addressCards.first()).toBeVisible();

  // Eliminar la dirección recién creada
  await customersPage.openFirstAddressMenu();
  await customersPage.clickDeleteAddressMenuItem();
  await customersPage.dialog.getByTestId("submit").click();
  await customersPage.expectSuccessBanner();

  // Verificar que ya no haya tarjetas de dirección
  await expect(customersPage.addressCards).toHaveCount(0);
});
