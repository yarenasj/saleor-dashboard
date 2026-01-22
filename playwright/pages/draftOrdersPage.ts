import { URL_LIST } from "@data/url";
import { BasePage } from "@pages/basePage";
import type { Page } from "@playwright/test";

export class DraftOrdersPage extends BasePage {
  readonly page: Page;

  constructor(
    page: Page,
    readonly createOrderButton = page.getByTestId("create-order-button"),
    readonly addProductsButton = page.getByTestId("add-products-button"),
    readonly confirmButton = page.getByTestId("confirm-button"),
    readonly backButton = page.getByTestId("back-button"),
    readonly selectCustomer = page.getByTestId("select-customer"),
    readonly customerEmail = page.getByTestId("customer-email"),
    readonly editShippingAddressButton = page.getByTestId("edit-shipping-address"),
    readonly editBillingAddressButton = page.getByTestId("edit-billing-address"),
    readonly shippingAddressSection = page.getByTestId("shipping-address-section"),
    readonly billingAddressSection = page.getByTestId("billing-address-section"),
    readonly orderSummary = page.getByTestId("order-summary"),
    readonly saveButton = page.getByTestId("button-bar-confirm"),
  ) {
    super(page);
    this.page = page;
  }

  async gotoDraftOrderListView() {
    await this.page.goto(URL_LIST.orders + "drafts");
  }

  async gotoExistingDraftOrderPage(draftOrderId: string) {
    const draftOrderUrl = URL_LIST.orders + draftOrderId;

    await console.log("Navigating to draft order details: " + draftOrderUrl);
    await this.page.goto(draftOrderUrl);
  }

  async createNewDraftOrder() {
    // Navegar directamente a crear un draft order
    await this.page.goto(URL_LIST.orders + "drafts?action=create-order");
    await this.page.waitForTimeout(2000);
    
    // Buscar el combobox de canal y seleccionar Channel-PLN
    const channelCombobox = this.page.locator('[role="combobox"]').first();
    if (await channelCombobox.isVisible({ timeout: 3000 }).catch(() => false)) {
      await channelCombobox.click();
      await this.page.waitForTimeout(500);
      
      // Buscar específicamente Channel-PLN
      const channelOption = this.page.getByRole("option", { name: "Channel-PLN" });
      if (await channelOption.isVisible({ timeout: 2000 }).catch(() => false)) {
        await channelOption.click();
      } else {
        // Si no se encuentra, usar el primero disponible
        await this.page.locator('[role="option"]').first().click();
      }
      await this.page.waitForTimeout(500);
    }
    
    // Hacer click en el botón de confirmar
    const confirmButton = this.page.getByRole("button", { name: /confirm/i });
    await confirmButton.click();
    await this.page.waitForTimeout(3000);
    
    // Esperar a que la URL cambie y contenga un ID de orden
    await this.page.waitForURL(/\/orders\/[^/]+/, { timeout: 10000 });
    
    // Log para debug
    const currentUrl = this.page.url();
    console.log("Draft order created, URL:", currentUrl);
    
    await this.waitForDOMToFullyLoad();
    await this.page.waitForTimeout(2000);
  }

  async clickAddProductsButton() {
    await this.addProductsButton.click();
  }

  async clickConfirmButton() {
    await this.confirmButton.click();
  }

  async clickBackButton() {
    await this.backButton.click();
  }

  async clickSaveButton() {
    await this.saveButton.click();
  }

  async clickEditShippingAddressButton() {
    await this.editShippingAddressButton.click();
  }

  async clickEditBillingAddressButton() {
    await this.editBillingAddressButton.click();
  }

  async selectCustomerForDraft(customerEmail: string) {
    // Esperar a que la página del draft order cargue
    await this.page.waitForTimeout(2000);
    
    // Buscar el botón de "edit customer" en el sidebar
    const editCustomerButton = this.page.getByTestId("edit-customer");
    await editCustomerButton.waitFor({ state: "visible", timeout: 10000 });
    await editCustomerButton.click();
    await this.page.waitForTimeout(1000);
    
    // Ahora buscar el combobox de selección de customer
    const customerCombobox = this.page.getByTestId("select-customer");
    await customerCombobox.waitFor({ state: "visible", timeout: 5000 });
    await customerCombobox.click();
    await this.page.waitForTimeout(500);
    
    // Llenar el input de búsqueda
    const searchInput = this.page.locator('input[name="query"]').first();
    await searchInput.fill(customerEmail);
    await this.page.waitForTimeout(1500);
    
    // Seleccionar el primer resultado
    await this.page.getByRole("option").first().click();
    await this.page.waitForTimeout(1000);
    
    // Cerrar el modal haciendo click en el botón de confirmar o presionando Escape
    await this.page.keyboard.press("Escape");
    await this.page.waitForTimeout(1000);
  }

  async addProductToDraft(productName: string) {
    // Esperar a que no haya modales abiertos
    await this.page.waitForTimeout(2000);
    
    // Esperar a que el botón de agregar productos esté visible y hacer click
    await this.addProductsButton.waitFor({ state: "visible", timeout: 5000 });
    await this.addProductsButton.click();
    await this.page.waitForTimeout(2000);
    
    // Esperar a que el diálogo de productos se abra
    const searchInput = this.page.getByPlaceholder("Search by product name, attribute, product type etc...");
    await searchInput.waitFor({ state: "visible", timeout: 10000 });
    
    // Buscar el producto
    await searchInput.fill(productName);
    await this.page.waitForTimeout(1500);
    
    // Seleccionar el primer producto de los resultados
    const firstCheckbox = this.page.locator('[type="checkbox"]').first();
    await firstCheckbox.waitFor({ state: "visible", timeout: 5000 });
    await firstCheckbox.click();
    await this.page.waitForTimeout(500);
    
    // Confirmar selección
    await this.clickConfirmButton();
    await this.page.waitForTimeout(1500);
  }

  async finalizeDraftOrder() {
    // Click en el botón de finalizar draft
    await this.clickSaveButton();
  }

  async clickFinalizeButton() {
    // Buscar y hacer click en el botón "Finalize" para convertir draft en orden normal
    const finalizeButton = this.page.getByTestId("button-bar-confirm");
    await finalizeButton.waitFor({ state: "visible", timeout: 5000 });
    await finalizeButton.click();
  }

  async deleteDraftOrder() {
    // Click en el menú de acciones
    await this.page.getByTestId("menu").click();
    await this.page.waitForTimeout(500);
    // Click en "Cancel order"
    await this.page.getByText("Cancel order").click();
    await this.waitForDOMToFullyLoad();
    // Confirmar eliminación
    await this.clickSubmitButton();
  }
}
