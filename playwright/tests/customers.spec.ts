import { CUSTOMERS } from "@data/e2eTestData";
import { AddressesListPage } from "@pages/addressesListPage";
import { CustomersPage } from "@pages/customersPage";
import { DeleteAddressDialog } from "@pages/dialogs/deleteAddressDialog";
import { AddressForm } from "@pages/forms/addressFormCustomer";
import { test } from "utils/testWithPermission";
import { expect } from "@playwright/test";

test.use({ permissionName: "admin" });

let customersPage: CustomersPage;
let addressesListPage: AddressesListPage;
let addressForm: AddressForm;
let deleteAddressDialog: DeleteAddressDialog;

test.beforeEach(async ({ page }) => {
  customersPage = new CustomersPage(page);
  addressesListPage = new AddressesListPage(page);
  addressForm = new AddressForm(page);
  deleteAddressDialog = new DeleteAddressDialog(page);
});

test("SALEOR_CUSTOMERS_1 - Crear un customer #e2e #customers", async () => {
  const timestamp = Date.now();
  const email = `e2e.customer.${timestamp}@example.com`;
  const firstName = "E2E";
  const lastName = "Customer";
  await customersPage.gotoCreateView();
  await customersPage.fillCustomerForm({ firstName, lastName, email });
  await customersPage.save();
  await customersPage.expectSuccessBanner();
  await customersPage.gotoListView();
  await customersPage.assertCustomerInList(email);
});

test("SALEOR_CUSTOMERS_2 - Editar un customer existente #e2e #customers", async () => {
  const { email } = CUSTOMERS.editCustomer;
  const newName = "E2E Edited";
  await customersPage.gotoListView();
  await customersPage.clickCustomerRowByEmail(email);
  await customersPage.firstNameInput.fill(newName);
  await customersPage.save();
  await customersPage.expectSuccessBanner();
  await customersPage.gotoListView();
  await customersPage.assertCustomerInList(email);
});

test("SALEOR_CUSTOMERS_3 - Eliminar un customer #e2e #customers", async () => {
  const timestamp = Date.now();
  const email = `e2e.customer.${timestamp}@example.com`;
  await customersPage.gotoCreateView();
  await customersPage.fillCustomerForm({ firstName: "Delete", lastName: "Me", email });
  await customersPage.save();
  await customersPage.expectSuccessBanner();
  await customersPage.gotoListView();
  await customersPage.clickCustomerRowByEmail(email);
  await customersPage.deleteCustomerFromDetailsPage();
  await customersPage.gotoListView();
  await customersPage.assertCustomerNotInList(email);
});

test("SALEOR_CUSTOMERS_4 - Bulk delete customers #e2e #customers", async () => {
  // Crea los customers a eliminar
  const emails = [
    `bulk1.customer.${Date.now()}@example.com`,
    `bulk2.customer.${Date.now() + 1}@example.com`,
  ];
  for (const email of emails) {
    await customersPage.gotoCreateView();
    await customersPage.fillCustomerForm({
      firstName: "Bulk",
      lastName: "Delete",
      email,
    });
    await customersPage.save();
    await customersPage.expectSuccessBanner();
    await customersPage.gotoListView();
    await customersPage.assertCustomerInList(email);
  }
  // Elimina en bulk usando helpers basePage + dialog
  await customersPage.gotoListView();
  await customersPage.bulkDeleteCustomersByEmails(emails);
  await customersPage.expectSuccessBanner();
});

test("SALEOR_CUSTOMERS_5 - Add, Edit, Delete customer address #e2e #customers", async () => {
  // Navegar
  await customersPage.gotoListView();
  const email = "address.customer.1765753204093@example.com";
  await customersPage.clickCustomerRowByEmail(email);
  await customersPage.gotoAddressesTab();

  // Add address
  await addressesListPage.clickAddAddress();
  const streetA = "Avenida E2E " + Date.now();
  await addressForm.completeBasicInfoAddressForm({
    firstName: "E2E",
    lastName: "Customer",
    companyName: "E2E Company",
    phone: "123456789",
    addressLine1: streetA,
    addressLine2: "",
    city: "Test City",
    country: "Colombia",
    zip: "540001",
    countryArea: "Norte de Santander",
  });
  await addressForm.save();
  await addressesListPage.expectAddressByField(streetA);

  // Edit address
  await addressesListPage.clickShowMoreMenu(streetA);
  await addressesListPage.editAddressButton.click();
  const streetB = streetA + " Editada 2";
  await addressForm.completeBasicInfoAddressForm({
    firstName: "E2E",
    lastName: "Customer",
    companyName: "E2E Company",
    phone: "123456789",
    addressLine1: streetB,
    addressLine2: "",
    city: "Test City",
    country: "",
    zip: "540018",
    countryArea: "",
  });
  await addressForm.save();
  await customersPage.expectSuccessBanner();
  await addressesListPage.expectAddressByField(streetB);

  // Delete address
  await addressesListPage.clickShowMoreMenu(streetB);
  await addressesListPage.deleteAddressButton.click();
  await deleteAddressDialog.confirm();
  await customersPage.expectSuccessBanner();
  await expect(
    addressesListPage.savedAddress.filter({
      hasText: streetB,
    }),
  ).not.toBeVisible();
});
