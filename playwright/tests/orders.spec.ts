import { expect } from "@playwright/test";
import { test } from "../utils/testWithPermission";
import { OrdersPage } from "../pages/ordersPage";

test.describe("Módulo de Órdenes - Pruebas E2E #e2e", () => {
  test.use({ permissionName: "admin" });

  let ordersPage: OrdersPage;
  const draftOrderId = "T3JkZXI6NTk0YTQ4NjQtNTgwMS00MzBhLTllN2YtNjNmYTc5MmFjYjg2";
  const noProductsOrderId = "T3JkZXI6NWE0NWI5OGUtMGU3NS00OTU3LWFiNTctNjM5OGMyNzNiYzJl";
  const orderIdWithPayment = "T3JkZXI6OTdjMmRjMjMtNTBmYi00NDFmLWJlZGUtZDIxOWY5MzUwYWRj";
  const orderIdWithFulfillment = "T3JkZXI6ZjNlODFhZDMtN2NjMi00MTQ2LTlkYmMtMWExYjVjNDM1MDE1";
  const orderWithAddress = "T3JkZXI6ZjNiYjdhMzQtZWQ0OC00NTg4LTkyZjYtNDlmNGVhZDk0NzMw";

  test.beforeEach(async ({ page }) => {
    ordersPage = new OrdersPage(page);
  });

  // ============================================================
  // 1. NAVEGACIÓN Y LISTADO
  // ============================================================

  test.describe("1. Navegación y Listado", () => {
    test.beforeEach(async () => {
      await ordersPage.gotoOrdersList();
    });

    test("TC-ORD-001: Verificar que se muestra la página de listado de órdenes @e2e @orders @smoke", async () => {
      // Verificar que la página cargó correctamente
      await expect(ordersPage.createOrderButton).toBeVisible({ timeout: 10000 });
      await expect(ordersPage.searchInput).toBeVisible({ timeout: 10000 });
    });

    test("TC-ORD-002: Verificar funcionalidad de búsqueda de órdenes @e2e @orders @smoke", async () => {
      // Obtener conteo inicial
      const initialCount = await ordersPage.getOrdersCount();

      if (initialCount > 0) {
        // Obtener el número de la primera orden
        const orderNumber = await ordersPage.getFirstOrderNumber();

        if (orderNumber) {
          // Buscar la orden
          await ordersPage.searchOrderByNumber(orderNumber);

          // Verificar que aparece en resultados
          await ordersPage.expectOrderInList(orderNumber);
        }
      }
    });

    test("TC-ORD-003: Verificar navegación a página de creación al hacer clic en crear orden @e2e @orders @smoke", async () => {
      await ordersPage.gotoCreateOrder();

      // Verificar navegación a página de creación
      await expect(ordersPage.page).toHaveURL(/\/orders/);
      await ordersPage.expectPageNotToHave500Error();
    });
  });

  // ============================================================
  // 2. VISUALIZACIÓN DE ORDEN
  // ============================================================

  test.describe("2. Visualización de Orden", () => {
    test.beforeEach(async () => {
      await ordersPage.gotoOrdersList();
    });

    test("TC-ORD-004: Verificar visualización completa de detalles de orden @e2e @orders", async () => {
      await ordersPage.goToExistingOrderPage(draftOrderId);

      // Verificar elementos principales
      await expect(ordersPage.orderHeader).toBeVisible();
    });

    test("TC-ORD-005: Verificar visualización de información del cliente @e2e @orders", async () => {
      await ordersPage.goToExistingOrderPage(draftOrderId);

      // Verificar sección de cliente
      await ordersPage.expectCustomerSectionVisible();
    });

    test("TC-ORD-006: Verificar visualización de líneas de productos @e2e @orders", async () => {
      await ordersPage.goToExistingOrderPage(draftOrderId);

      // Verificar líneas de productos
      await ordersPage.expectOrderLinesVisible();
    });
  });

  // ============================================================
  // 3. OPERACIONES BÁSICAS CON DRAFT ORDERS
  // ============================================================

  test.describe("3. Operaciones con Draft Orders", () => {
    test("TC-ORD-007: Verificar creación de borrador de orden (draft) @e2e @orders @smoke", async () => {
      await ordersPage.gotoCreateOrder();

      // Verificar que navega a la página correcta
      await expect(ordersPage.page).toHaveURL(/\/orders/);
      await expect(ordersPage.addProductButton).toBeVisible({ timeout: 10000 });
    });

    test("TC-ORD-008: Verificar apertura de diálogo para agregar producto a draft @e2e @orders", async () => {
      await ordersPage.gotoCreateOrder();

      // Hacer clic en agregar producto
      await ordersPage.clickAddProductButton();

      // Verificar que se abre el diálogo
      await expect(ordersPage.confirmButton).toBeVisible({ timeout: 10000 });
    });

    test("TC-ORD-009: Verificar apertura de selector de cliente en draft @e2e @orders", async () => {
      await ordersPage.gotoCreateOrder();

      // Hacer clic en agregar cliente
      await ordersPage.clickAddCustomerButton();

      // Verificar que aparece selector o lista de clientes
      await ordersPage.page.waitForTimeout(1000);
      await expect(ordersPage.customerSelector).toBeVisible({ timeout: 10000 });
    });

    test("TC-ORD-010: Verificar existencia de botón finalizar draft @e2e @orders", async () => {
      await ordersPage.goToExistingOrderPage(draftOrderId);

      await expect(ordersPage.finalizeDraftButton).toBeVisible({ timeout: 10000 });
    });
  });

  // ============================================================
  // 4. OPERACIONES CON ÓRDENES EXISTENTES
  // ============================================================

  test.describe("4. Operaciones con Órdenes", () => {
    test.beforeEach(async () => {
      await ordersPage.gotoOrdersList();
    });

    test("TC-ORD-011: Verificar apertura de diálogo para cancelar orden @e2e @orders", async () => {
      await ordersPage.goToExistingOrderPageNoProducts(noProductsOrderId);

      // Intentar abrir diálogo de cancelación
      await ordersPage.showMoreButton.click();
      await ordersPage.cancelOrderButton.click();

      await ordersPage.waitForDialog();
      await expect(ordersPage.confirmDialog).toBeVisible();

      // Cerrar el diálogo sin confirmar
      await ordersPage.closeDialog();
    });

    test("TC-ORD-012: Verificar visualización de sección de pagos @e2e @orders", async () => {
      await ordersPage.goToExistingOrderPage(orderIdWithPayment);

      // Verificar sección de pagos
      await ordersPage.expectPaymentSectionVisible();
    });

    test("TC-ORD-013: Verificar disponibilidad de botón fulfill para órdenes con productos sin enviar @e2e @orders", async () => {
      await ordersPage.goToExistingOrderPage(orderIdWithFulfillment);

      // Verificar si existe botón fulfill
      await ordersPage.expectFulfillButtonVisible();
    });

    test("TC-ORD-014: Verificar apertura de diálogo para editar dirección de envío @e2e @orders", async () => {
      await ordersPage.goToExistingOrderPageNoProducts(orderWithAddress);

      // Verificar si existe botón de editar dirección
      const editAddressExists = await ordersPage.editShippingAddressButton
        .isVisible({ timeout: 5000 })
        .catch(() => false);

      if (editAddressExists) {
        await ordersPage.clickEditShippingAddress();
        await expect(ordersPage.customerAddressOption).toBeVisible({ timeout: 10000 });

        // Cerrar el diálogo
        await ordersPage.closeDialogTwo();
      }
    });
  });

  // ============================================================
  // 5. NAVEGACIÓN Y CONFIGURACIÓN
  // ============================================================

  test.describe("5. Navegación y Configuración", () => {
    test("TC-ORD-015: Verificar navegación completa del flujo de órdenes @e2e @orders @smoke", async () => {
      // Paso 1: Página de creación de orden
      await ordersPage.gotoCreateOrder();
      await ordersPage.expectPageNotToHave500Error();
      await expect(ordersPage.addProductButton).toBeVisible();

      // Paso 2: Página de drafts
      await ordersPage.gotoDraftOrders();
      await ordersPage.expectPageNotToHave500Error();

      // Paso 3: Página de órdenes
      await ordersPage.gotoOrdersList();
      await ordersPage.expectPageNotToHave500Error();
      await expect(ordersPage.gridCanvas).toBeVisible();
    });

    test("TC-ORD-016: Verificar visualización de página de configuración de órdenes @e2e @orders @smoke", async () => {
      await ordersPage.gotoOrderSettings();

      // Verificar elementos de configuración
      await expect(ordersPage.autoConfirmCheckbox).toBeVisible({ timeout: 10000 });
      await expect(ordersPage.autoFulfillGiftCardCheckbox).toBeVisible({ timeout: 10000 });
      await ordersPage.expectPageNotToHave500Error();
    });

    test("TC-ORD-017: Verificar navegación entre tabs de Órdenes y Drafts @e2e @orders @smoke", async () => {
      // Ir a órdenes
      await ordersPage.gotoOrdersList();
      await expect(ordersPage.page).not.toHaveURL(/draft/);

      // Ir a drafts
      await ordersPage.gotoDraftOrders();
      await expect(ordersPage.page).toHaveURL(/draft/);

      // Volver a órdenes
      await ordersPage.gotoOrdersList();
      await expect(ordersPage.gridCanvas).toBeVisible();
    });

    test("TC-ORD-018: Verificar que la página de órdenes carga sin errores 500 @e2e @orders @smoke", async () => {
      // Navegar a órdenes
      const response = await ordersPage.page.goto("/orders");

      // Verificar status code
      expect(response?.status()).toBeLessThan(500);

      // Verificar que no hay errores visibles
      await ordersPage.expectPageNotToHave500Error();
    });
  });
});
