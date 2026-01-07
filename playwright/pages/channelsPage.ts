import { Locator, Page, expect } from "@playwright/test";

export class ChannelsPage {
  readonly page: Page;

  // ============================================
  // LOCATORS - Channels List Page
  // ============================================
  readonly addChannelButton: Locator;
  readonly channelsList: Locator;
  readonly channelRow: Locator;
  readonly channelNameCell: Locator;
  readonly deleteChannelButton: Locator;
  readonly channelLimitAlert: Locator;

  // ============================================
  // LOCATORS - Channel Create/Edit Form
  // ============================================
  readonly channelNameInput: Locator;
  readonly slugInput: Locator;
  readonly slugCopyButton: Locator;
  readonly currencySelect: Locator;
  readonly countrySelect: Locator;
  readonly deleteExpiredOrderInput: Locator;

  // Order Settings Checkboxes
  readonly markAsPaidCheckbox: Locator;
  readonly allowUnpaidOrdersCheckbox: Locator;
  readonly defaultTransactionStrategyCheckbox: Locator;
  readonly automaticallyCompleteCheckoutsCheckbox: Locator;

  // ============================================
  // LOCATORS - Shipping Zones Section
  // ============================================
  readonly shippingZonesSection: Locator;
  readonly shippingZonesAccordion: Locator;
  readonly shippingZonesExpandIcon: Locator;
  readonly shippingZonesAddLink: Locator;
  readonly shippingZonesAddButton: Locator;
  readonly shippingZonesAutoComplete: Locator;

  // ============================================
  // LOCATORS - Warehouses Section
  // ============================================
  readonly warehousesSection: Locator;
  readonly warehousesAccordion: Locator;
  readonly warehousesExpandIcon: Locator;
  readonly warehousesAddLink: Locator;
  readonly warehousesAddButton: Locator;
  readonly warehousesAutoComplete: Locator;
  readonly warehouseDragHandle: Locator;

  // ============================================
  // LOCATORS - Channel Status (Edit only)
  // ============================================
  readonly channelStatusCard: Locator;
  readonly channelStatusText: Locator;
  readonly activateButton: Locator;
  readonly deactivateButton: Locator;

  // ============================================
  // LOCATORS - Channel Delete Dialog
  // ============================================
  readonly deleteDialog: Locator;
  readonly deleteDialogTitle: Locator;
  readonly channelSelectInDialog: Locator;
  readonly confirmDeleteButton: Locator;
  readonly cancelDeleteButton: Locator;

  // ============================================
  // LOCATORS - Common Actions
  // ============================================
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly backButton: Locator;
  readonly deleteButtonInSavebar: Locator;

  // ============================================
  // LOCATORS - Notifications & Errors
  // ============================================
  readonly successNotification: Locator;
  readonly errorNotification: Locator;
  readonly fieldError: Locator;

  constructor(page: Page) {
    this.page = page;

    // ============================================
    // INITIALIZE - Channels List Page
    // ============================================
    this.addChannelButton = page.getByTestId("add-channel");
    this.channelsList = page.getByTestId("channel-list");
    this.channelRow = page.getByTestId("channel-row");
    this.channelNameCell = page.getByTestId("name");
    this.deleteChannelButton = page.getByTestId("delete-channel");
    this.channelLimitAlert = page.getByText("Channel limit reached");

    // ============================================
    // INITIALIZE - Channel Create/Edit Form
    // ============================================
    this.channelNameInput = page.getByTestId("channel-name-input");
    this.slugInput = page.getByTestId("slug-name-input");
    this.slugCopyButton = page
        .getByTestId("slug-name-input")
        .locator("xpath=ancestor::label")  // Subir al label padre
        .locator("button[type='button']");
    this.currencySelect = page.getByTestId("channel-currency-select-input");
    this.countrySelect = page.getByTestId("country-select-input");
    this.deleteExpiredOrderInput = page.getByTestId("delete-expired-order-input");

    // Order Settings Checkboxes
    this.markAsPaidCheckbox = page.getByTestId("order-settings-mark-as-paid");
    this.allowUnpaidOrdersCheckbox = page.getByTestId("allow-unpaid-orders-checkbox");
    this.defaultTransactionStrategyCheckbox = page.getByTestId(
      "default-transaction-strategy-checkbox"
    );
    this.automaticallyCompleteCheckoutsCheckbox = page.getByTestId(
      "automatically-complete-checkouts-checkbox"
    );

    // ============================================
    // INITIALIZE - Shipping Zones Section
    // ============================================
    this.shippingZonesSection = page.getByTestId("shipping-zones-section");
    this.shippingZonesAccordion = this.shippingZonesSection.locator('[role="button"]');
    this.shippingZonesExpandIcon = this.shippingZonesSection.getByTestId("expand-icon");
    this.shippingZonesAddLink = page.getByTestId("shipping-add-link");
    this.shippingZonesAddButton = page.getByTestId("shipping-add-button");
    this.shippingZonesAutoComplete = page.getByTestId("shipping-auto-complete-select");

    // ============================================
    // INITIALIZE - Warehouses Section
    // ============================================
    this.warehousesSection = page.getByTestId("warehouses-section");
    this.warehousesAccordion = this.warehousesSection.locator('[role="button"]');
    this.warehousesExpandIcon = this.warehousesSection.getByTestId("expand-icon");
    this.warehousesAddLink = page.getByTestId("warehouse-add-link");
    this.warehousesAddButton = page.getByTestId("warehouse-add-button");
    this.warehousesAutoComplete = page.getByTestId("warehouse-auto-complete-select");
    this.warehouseDragHandle = page.getByTestId("button-drag-handle");

    // ============================================
    // INITIALIZE - Channel Status
    // ============================================
    this.channelStatusCard = page.getByText("Estado del canal").locator("..");
    this.channelStatusText = page.getByText(/Activo|Inactivo/);
    this.activateButton = page.getByRole("button", { name: "Activar" });
    this.deactivateButton = page.getByRole("button", { name: "Desactivar" });

    // ============================================
    // INITIALIZE - Delete Dialog
    // ============================================
    this.deleteDialog = page.locator('[role="dialog"]');
    this.deleteDialogTitle = this.deleteDialog.locator("h2");
    this.channelSelectInDialog = page.getByLabel("Select destination channel:");
    this.confirmDeleteButton = this.deleteDialog.getByRole("button", { name: "Borrar" });
    this.cancelDeleteButton = this.deleteDialog.getByRole("button", { name: "Cancel" });

    // ============================================
    // INITIALIZE - Common Actions
    // ============================================
    this.saveButton = page.getByTestId("button-bar-confirm");
    this.cancelButton = page.getByTestId("button-bar-cancel");
    this.backButton = page.getByRole("button", { name: "Back" });
    this.deleteButtonInSavebar = page.getByTestId("button-bar-delete");

    // ============================================
    // INITIALIZE - Notifications & Errors
    // ============================================
    this.successNotification = page.locator('[data-test-type="success"]');
    this.errorNotification = page.locator('[data-test-type="error"]');
    this.fieldError = page.locator('[class*="error"]');
  }

  // ============================================
  // NAVIGATION METHODS
  // ============================================

  async goto() {
    await this.page.goto("/channels");
    await this.page.waitForLoadState("domcontentloaded");
  }

  async gotoCreateChannel() {
    await this.page.goto("/channels/add");
    await this.page.waitForLoadState("domcontentloaded");
  }

  async gotoChannelDetails(channelId: string) {
    await this.page.goto(`/channels/${channelId}`);
    await this.page.waitForLoadState("domcontentloaded");
  }

  async clickAddChannel() {
    await this.addChannelButton.click();
    await this.page.waitForURL("**/channels/add");
  }

  async clickChannelRow(channelName: string) {
    // Esperar a que la tabla esté completamente cargada
    await this.channelsList.waitFor({ state: "visible" });
    await this.page.waitForLoadState("networkidle");
    
    // Buscar la fila que contiene el nombre exacto del canal
    const row = this.page
      .locator('[data-test-id="channel-row"]')
      .filter({ has: this.page.getByTestId("name").filter({ hasText: channelName }) })
      .first();
    
    // Verificar que la fila existe
    await expect(row).toBeVisible({ timeout: 5000 });
    
    // Hacer clic
    await row.click();
    
    // Esperar la navegación
    await this.page.waitForURL("**/channels/**", { timeout: 10000 });
  }

  // ============================================
  // CHANNEL LIST METHODS
  // ============================================

  async getChannelCount(): Promise<number> {
    return await this.channelRow.count();
  }

  async isChannelInList(channelName: string): Promise<boolean> {
    const count = await this.channelRow.filter({ hasText: channelName }).count();
    return count > 0;
  }

  async getChannelNames(): Promise<string[]> {
    const names: string[] = [];
    const count = await this.channelNameCell.count();

    for (let i = 0; i < count; i++) {
      const name = await this.channelNameCell.nth(i).textContent();
      if (name) names.push(name.trim());
    }

    return names;
  }

  async clickDeleteChannel(channelName: string) {
    const row = this.channelRow.filter({ hasText: channelName });
    await row.locator('[data-test-id="delete-channel"]').click();
  }

  // ============================================
  // CHANNEL FORM METHODS
  // ============================================

  async fillChannelName(name: string) {
    await this.channelNameInput.clear();
    await this.channelNameInput.fill(name);
  }

  async fillSlug(slug: string) {
    await this.slugInput.clear();
    await this.slugInput.fill(slug);
  }

  async getSlugValue(): Promise<string> {
    return (await this.slugInput.inputValue()) || "";
  }

  async clickCopySlug() {
    await this.slugCopyButton.click();
  }

  async selectCurrency(currency: string) {
  // Click para abrir el combobox
  await this.currencySelect.click();
  await this.page.waitForTimeout(300);
  
  // Escribir en el input
  await this.page.keyboard.type(currency);
  await this.page.waitForTimeout(700);
  
  // 🔧 Buscar todas las opciones VISIBLES (esto evita el strict mode)
  const visibleOptions = this.page.locator('[role="option"]:visible');
  
  // Esperar a que aparezca al menos una opción
  await visibleOptions.first().waitFor({ state: "visible", timeout: 5000 });
  
  // Contar las opciones y tomar la segunda si hay más de una
  // (la primera es "Añadir: XXX", la segunda es la opción real)
  const optionCount = await visibleOptions.count();
  const targetIndex = optionCount > 1 ? 1 : 0;
  
  await visibleOptions.nth(targetIndex).click();
  await this.page.waitForTimeout(500);
}

async selectCountry(country: string) {
  // Click para abrir el combobox
  await this.countrySelect.click();
  await this.page.waitForTimeout(300);
  
  // Escribir en el input
  await this.page.keyboard.type(country);
  await this.page.waitForTimeout(700);
  
  // 🔧 Buscar todas las opciones VISIBLES
  const visibleOptions = this.page.locator('[role="option"]:visible');
  
  // Esperar a que aparezca al menos una opción
  await visibleOptions.first().waitFor({ state: "visible", timeout: 5000 });
  
  // Tomar la segunda opción si hay más de una (evitar "Añadir:")
  const optionCount = await visibleOptions.count();
  const targetIndex = optionCount > 1 ? 1 : 0;
  
  await visibleOptions.nth(targetIndex).click();
  await this.page.waitForTimeout(500);
}

  async fillDeleteExpiredOrders(days: number) {
    await this.deleteExpiredOrderInput.clear();
    await this.deleteExpiredOrderInput.fill(days.toString());
  }

  async toggleMarkAsPaid() {
    await this.markAsPaidCheckbox.click();
  }

  async toggleAllowUnpaidOrders() {
    await this.allowUnpaidOrdersCheckbox.click();
  }

  async toggleDefaultTransactionStrategy() {
    await this.defaultTransactionStrategyCheckbox.click();
  }

  async toggleAutomaticallyCompleteCheckouts() {
    await this.automaticallyCompleteCheckoutsCheckbox.click();
  }

  async isMarkAsPaidChecked(): Promise<boolean> {
    return await this.markAsPaidCheckbox.isChecked();
  }

  async isAllowUnpaidOrdersChecked(): Promise<boolean> {
    return await this.allowUnpaidOrdersCheckbox.isChecked();
  }

  async isDefaultTransactionStrategyChecked(): Promise<boolean> {
    return await this.defaultTransactionStrategyCheckbox.isChecked();
  }

  async isAutomaticallyCompleteCheckoutsChecked(): Promise<boolean> {
    return await this.automaticallyCompleteCheckoutsCheckbox.isChecked();
  }

  // ============================================
  // SHIPPING ZONES METHODS
  // ============================================

  async expandShippingZones() {
    const isExpanded = await this.shippingZonesAccordion.getAttribute("data-state");
    if (isExpanded !== "open") {
      await this.shippingZonesExpandIcon.click();
      await this.page.waitForTimeout(500);
    }
  }

  async clickAddShippingZone() {
    await this.expandShippingZones();
    await this.shippingZonesAddLink.click();
  }

  async selectShippingZone(zoneName: string) {
    await this.shippingZonesAutoComplete.click();
    await this.page.keyboard.type(zoneName);
    await this.page.waitForTimeout(500);
    await this.page.keyboard.press("Enter");
  }

  async addShippingZone(zoneName: string) {
    await this.clickAddShippingZone();
    await this.selectShippingZone(zoneName);
  }

  async removeShippingZone(zoneName: string) {
    await this.expandShippingZones();
    const item = this.shippingZonesSection.getByText(zoneName);
    const deleteButton = item.locator("..").locator('[data-test-id="button-delete-icon"]');
    await deleteButton.click();
  }

  async getShippingZonesCount(): Promise<number> {
    await this.expandShippingZones();
    const text = await this.shippingZonesAccordion.textContent();
    const match = text?.match(/(\d+)/);
    return match ? parseInt(match[1]) : 0;
  }

  // ============================================
  // WAREHOUSES METHODS
  // ============================================

  async expandWarehouses() {
    const isExpanded = await this.warehousesAccordion.getAttribute("data-state");
    if (isExpanded !== "open") {
      await this.warehousesExpandIcon.click();
      await this.page.waitForTimeout(500);
    }
  }

  async clickAddWarehouse() {
    await this.expandWarehouses();
    await this.warehousesAddLink.click();
  }

  async selectWarehouse(warehouseName: string) {
    await this.warehousesAutoComplete.click();
    await this.page.keyboard.type(warehouseName);
    await this.page.waitForTimeout(500);
    await this.page.keyboard.press("Enter");
  }

  async addWarehouse(warehouseName: string) {
    await this.clickAddWarehouse();
    await this.selectWarehouse(warehouseName);
  }

  async removeWarehouse(warehouseName: string) {
    await this.expandWarehouses();
    const item = this.warehousesSection.getByText(warehouseName);
    const deleteButton = item.locator("..").locator('[data-test-id="button-delete-icon"]');
    await deleteButton.click();
  }

  async getWarehousesCount(): Promise<number> {
    await this.expandWarehouses();
    const text = await this.warehousesAccordion.textContent();
    const match = text?.match(/(\d+)/);
    return match ? parseInt(match[1]) : 0;
  }

  async reorderWarehouse(warehouseFrom: number, warehouseTo: number) {
    await this.expandWarehouses();
    const handles = this.warehouseDragHandle;
    const fromHandle = handles.nth(warehouseFrom);
    const toHandle = handles.nth(warehouseTo);

    await fromHandle.dragTo(toHandle);
  }

  // ============================================
  // CHANNEL STATUS METHODS (Edit Only)
  // ============================================

  async getChannelStatus(): Promise<"Activo" | "Inactivo"> {
    const statusText = await this.channelStatusText.textContent();
    return statusText?.includes("Activo") ? "Activo" : "Inactivo";
  }

  async activateChannel() {
    await this.activateButton.click();
  }

  async deactivateChannel() {
    await this.deactivateButton.click();
  }

  async isActivateButtonVisible(): Promise<boolean> {
    return await this.activateButton.isVisible();
  }

  async isDeactivateButtonVisible(): Promise<boolean> {
    return await this.deactivateButton.isVisible();
  }

  // ============================================
  // DELETE DIALOG METHODS
  // ============================================

  async waitForDeleteDialog() {
    await this.deleteDialog.waitFor({ state: "visible" });
  }

  async isDeleteDialogVisible(): Promise<boolean> {
    return await this.deleteDialog.isVisible();
  }

  async getDeleteDialogTitle(): Promise<string> {
    return (await this.deleteDialogTitle.textContent()) || "";
  }

  async selectDestinationChannel(channelName: string) {
    await this.channelSelectInDialog.click();
    await this.page.keyboard.type(channelName);
    await this.page.keyboard.press("Enter");
  }

  async confirmDelete() {
    await this.confirmDeleteButton.click();
  }

  async cancelDelete() {
    await this.cancelDeleteButton.click();
  }

  async deleteChannel(destinationChannel?: string) {
    await this.waitForDeleteDialog();
    if (destinationChannel) {
      await this.selectDestinationChannel(destinationChannel);
    }
    await this.confirmDelete();
  }

  // ============================================
  // FORM ACTIONS METHODS
  // ============================================

  async clickSave() {
    await this.saveButton.click();
  }

  async clickCancel() {
    await this.cancelButton.click();
  }

  async clickDelete() {
    await this.deleteButtonInSavebar.click();
  }

  async saveAndWaitForResponse() {
    await Promise.all([
      this.page.waitForResponse((resp) => resp.url().includes("graphql")),
      this.clickSave(),
    ]);
  }

  // ============================================
  // VALIDATION & NOTIFICATIONS METHODS
  // ============================================

  async waitForSuccessNotification() {
    await this.successNotification.waitFor({ state: "visible", timeout: 10000 });
  }

  async waitForErrorNotification() {
    await this.errorNotification.waitFor({ state: "visible", timeout: 10000 });
  }

  async isSuccessNotificationVisible(): Promise<boolean> {
    return await this.successNotification.isVisible();
  }

  async isErrorNotificationVisible(): Promise<boolean> {
    return await this.errorNotification.isVisible();
  }

  async hasFieldError(fieldName: string): Promise<boolean> {
    const field = this.page.getByTestId(fieldName);
    const errorCount = await field.locator('[class*="error"]').count();
    return errorCount > 0;
  }

  async getFieldErrorMessage(fieldName: string): Promise<string> {
    const field = this.page.getByTestId(fieldName);
    const error = field.locator('[class*="error"]').first();
    return (await error.textContent()) || "";
  }

  // ============================================
  // COMPLETE WORKFLOWS
  // ============================================

  async createChannel(data: {
    name: string;
    slug: string;
    currency: string;
    country: string;
    deleteExpiredOrders?: number;
    markAsPaid?: boolean;
    allowUnpaidOrders?: boolean;
    shippingZones?: string[];
    warehouses?: string[];
  }) {
    await this.fillChannelName(data.name);
    await this.fillSlug(data.slug);
    await this.selectCurrency(data.currency);
    await this.selectCountry(data.country);

    if (data.deleteExpiredOrders !== undefined) {
      await this.fillDeleteExpiredOrders(data.deleteExpiredOrders);
    }

    if (data.markAsPaid !== undefined) {
      const isChecked = await this.isMarkAsPaidChecked();
      if (isChecked !== data.markAsPaid) {
        await this.toggleMarkAsPaid();
      }
    }

    if (data.allowUnpaidOrders !== undefined) {
      const isChecked = await this.isAllowUnpaidOrdersChecked();
      if (isChecked !== data.allowUnpaidOrders) {
        await this.toggleAllowUnpaidOrders();
      }
    }

    if (data.shippingZones && data.shippingZones.length > 0) {
      for (const zone of data.shippingZones) {
        await this.addShippingZone(zone);
      }
    }

    if (data.warehouses && data.warehouses.length > 0) {
      for (const warehouse of data.warehouses) {
        await this.addWarehouse(warehouse);
      }
    }

    await this.saveAndWaitForResponse();
  }

  async updateChannel(data: Partial<{
    name: string;
    slug: string;
    deleteExpiredOrders: number;
    markAsPaid: boolean;
    allowUnpaidOrders: boolean;
    status: "activate" | "deactivate";
  }>) {
    if (data.name !== undefined) {
      await this.fillChannelName(data.name);
    }

    if (data.slug !== undefined) {
      await this.fillSlug(data.slug);
    }

    if (data.deleteExpiredOrders !== undefined) {
      await this.fillDeleteExpiredOrders(data.deleteExpiredOrders);
    }

    if (data.markAsPaid !== undefined) {
      const isChecked = await this.isMarkAsPaidChecked();
      if (isChecked !== data.markAsPaid) {
        await this.toggleMarkAsPaid();
      }
    }

    if (data.allowUnpaidOrders !== undefined) {
      const isChecked = await this.isAllowUnpaidOrdersChecked();
      if (isChecked !== data.allowUnpaidOrders) {
        await this.toggleAllowUnpaidOrders();
      }
    }

    if (data.status) {
      if (data.status === "activate") {
        await this.activateChannel();
      } else {
        await this.deactivateChannel();
      }
    }

    await this.saveAndWaitForResponse();
  }

  // ============================================
  // ASSERTION HELPERS
  // ============================================

  async expectChannelToExist(channelName: string) {
    await expect(this.channelRow.filter({ hasText: channelName })).toBeVisible();
  }

  async expectChannelNotToExist(channelName: string) {
    await expect(this.channelRow.filter({ hasText: channelName })).not.toBeVisible();
  }

  async expectSuccessMessage() {
    await expect(this.successNotification).toBeVisible();
  }

  async expectErrorMessage() {
    await expect(this.errorNotification).toBeVisible();
  }

  async expectFieldError(fieldName: string) {
    const hasError = await this.hasFieldError(fieldName);
    expect(hasError).toBeTruthy();
  }

  async expectChannelStatus(status: "Activo" | "Inactivo") {
    const currentStatus = await this.getChannelStatus();
    expect(currentStatus).toBe(status);
  }
}