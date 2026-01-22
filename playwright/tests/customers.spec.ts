import { CustomersPage } from "@pages/customersPage";
import { test } from "utils/testWithPermission";

test.use({ permissionName: "admin" });

let customersPage: CustomersPage;

test.beforeEach(({ page }) => {
  customersPage = new CustomersPage(page);
});

test("TC: SALEOR_CUSTOMERS_1 Crear cliente básico #e2e #customers", async () => {
  await customersPage.gotoCustomerListView();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.clickCreateCustomerButton();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.typeCustomerFirstName("E2E Test");
  await customersPage.typeCustomerLastName("Customer");
  await customersPage.typeCustomerEmail(`e2e.customer.${Date.now()}@example.com`);
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();
});

test("TC: SALEOR_CUSTOMERS_2 Editar información del cliente #e2e #customers", async () => {
  // Primero crear un cliente para editar
  await customersPage.gotoCustomerListView();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.clickCreateCustomerButton();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.typeCustomerFirstName("Customer To");
  await customersPage.typeCustomerLastName("Edit");
  await customersPage.typeCustomerEmail(`customer.edit.${Date.now()}@example.com`);
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();

  // Ahora editar el cliente
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.typeCustomerNote("This is an updated note for the customer");
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();
});

test("TC: SALEOR_CUSTOMERS_3 Eliminar cliente #e2e #customers", async () => {
  // Primero crear un cliente para eliminar
  await customersPage.gotoCustomerListView();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.clickCreateCustomerButton();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.typeCustomerFirstName("Customer To");
  await customersPage.typeCustomerLastName("Delete");
  await customersPage.typeCustomerEmail(`customer.delete.${Date.now()}@example.com`);
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();

  // Ahora eliminar el cliente
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.clickDeleteButton();
  await customersPage.waitForDOMToFullyLoad();

  // Confirmar eliminación en el diálogo
  await customersPage.clickSubmitButton();
  await customersPage.expectSuccessBanner();
});

test("TC: SALEOR_CUSTOMERS_4 Eliminar clientes en masa #e2e #customers", async () => {
  // Primero crear varios clientes para eliminar en masa
  const customersToCreate = [
    { firstName: "Bulk Delete", lastName: "Customer 1" },
    { firstName: "Bulk Delete", lastName: "Customer 2" },
    { firstName: "Bulk Delete", lastName: "Customer 3" },
  ];

  for (const customer of customersToCreate) {
    await customersPage.gotoCustomerListView();
    await customersPage.waitForDOMToFullyLoad();
    await customersPage.clickCreateCustomerButton();
    await customersPage.waitForDOMToFullyLoad();
    await customersPage.typeCustomerFirstName(customer.firstName);
    await customersPage.typeCustomerLastName(customer.lastName);
    await customersPage.typeCustomerEmail(
      `bulk.delete.${customer.lastName.toLowerCase().replace(" ", ".")}.${Date.now()}@example.com`,
    );
    await customersPage.clickSaveButton();
    await customersPage.expectSuccessBanner();
  }

  // Ahora ir a la lista y seleccionar los clientes para eliminar en masa
  await customersPage.gotoCustomerListView();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.checkListRowsBasedOnContainingText(["Bulk Delete Customer"]);
  await customersPage.clickBulkDeleteGridRowsButton();
  await customersPage.waitForDOMToFullyLoad();

  // Confirmar eliminación en el diálogo
  await customersPage.clickSubmitButton();
  await customersPage.expectSuccessBanner();
});

test("TC: SALEOR_CUSTOMERS_5 Activar/desactivar cuenta de cliente #e2e #customers", async () => {
  // Primero crear un cliente
  await customersPage.gotoCustomerListView();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.clickCreateCustomerButton();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.typeCustomerFirstName("Customer");
  await customersPage.typeCustomerLastName("Active Toggle");
  await customersPage.typeCustomerEmail(`customer.toggle.${Date.now()}@example.com`);
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();

  // Ahora desactivar la cuenta del cliente
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.toggleCustomerActiveCheckbox();
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();
});

test("TC: SALEOR_CUSTOMERS_6 Agregar dirección de envío a cliente #e2e #customers", async () => {
  // Primero crear un cliente
  await customersPage.gotoCustomerListView();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.clickCreateCustomerButton();
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.typeCustomerFirstName("Customer With");
  await customersPage.typeCustomerLastName("Address");
  await customersPage.typeCustomerEmail(`customer.address.${Date.now()}@example.com`);
  await customersPage.clickSaveButton();
  await customersPage.expectSuccessBanner();

  // Ir a la página de gestión de direcciones
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.clickManageAddressesButton();
  await customersPage.waitForDOMToFullyLoad();

  // Agregar una nueva dirección (navegar directamente a la URL de agregar)
  const currentUrl = customersPage.page.url();
  await customersPage.page.goto(`${currentUrl}?action=add`);
  await customersPage.waitForDOMToFullyLoad();
  await customersPage.typeAddressFirstName("John");
  await customersPage.typeAddressLastName("Doe");
  await customersPage.typeAddressLine1("123 Main Street");
  await customersPage.typeAddressCity("New York");
  await customersPage.typeAddressZip("10001");
  await customersPage.selectAddressCountry("United States");
  await customersPage.clickSubmitButton();
  await customersPage.waitForDOMToFullyLoad();
});
