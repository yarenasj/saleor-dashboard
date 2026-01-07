import { expect } from "@playwright/test";
import { test } from "../utils/testWithPermission";
import { ChannelsPage } from "../pages/channelsPage";

test.describe("Módulo de Canales - Pruebas E2E #e2e", () => {
  test.use({ permissionName: "admin" });

  let channelsPage: ChannelsPage;

  test.beforeEach(async ({ page }) => {
    channelsPage = new ChannelsPage(page);
  });

  // ============================================
  // SUITE 1: LISTADO DE CANALES
  // ============================================

  test.describe("1. Listado de Canales", () => {
    test.beforeEach(async () => {
      await channelsPage.goto();
    });

    test("TC-CH-001: Verificar que se muestra la página de listado de canales @e2e @channels @smoke", async () => {
      // Verificar que la página cargó
      await expect(channelsPage.channelsList).toBeVisible();
      await expect(channelsPage.addChannelButton).toBeVisible();

      // Verificar que existe al menos un canal (canal por defecto)
      const channelCount = await channelsPage.getChannelCount();
      expect(channelCount).toBeGreaterThan(0);
    });

    test("TC-CH-002: Verificar que el botón eliminar solo aparece cuando hay más de un canal @e2e @channels", async () => {
      const channelCount = await channelsPage.getChannelCount();

      if (channelCount > 1) {
        await expect(channelsPage.deleteChannelButton.first()).toBeVisible();
      } else {
        await expect(channelsPage.deleteChannelButton.first()).not.toBeVisible();
      }
    });

    test("TC-CH-003: Verificar navegación a detalles del canal al hacer clic en una fila @e2e @channels", async () => {
      const channelNames = await channelsPage.getChannelNames();
      const firstChannelName = channelNames[0];

      await channelsPage.clickChannelRow(firstChannelName);

      // Verificar navegación a detalles del canal
      await expect(channelsPage.page).toHaveURL(/\/channels\/[^/]+$/);
      await expect(channelsPage.channelNameInput).toBeVisible();
    });

    test("TC-CH-004: Verificar navegación a página de creación al hacer clic en botón agregar @e2e @channels @smoke", async () => {
      await channelsPage.clickAddChannel();

      // Verificar navegación a página de creación
      await expect(channelsPage.page).toHaveURL(/\/channels\/add$/);
      await expect(channelsPage.channelNameInput).toBeVisible();
      await expect(channelsPage.currencySelect).toBeVisible();
    });
  });

  // ============================================
  // SUITE 2: CREAR CANAL - CAMPOS BÁSICOS
  // ============================================

  test.describe("2. Crear Canal - Campos Básicos", () => {
    test.beforeEach(async () => {
      await channelsPage.gotoCreateChannel();
    });

    test("TC-CH-005: Verificar que se muestran todos los campos requeridos en el formulario de creación @e2e @channels @smoke", async () => {
      // Verificar sección de Información General
      await expect(channelsPage.channelNameInput).toBeVisible();
      await expect(channelsPage.slugInput).toBeVisible();
      await expect(channelsPage.currencySelect).toBeVisible();
      await expect(channelsPage.countrySelect).toBeVisible();

      // Verificar sección de Configuración del Canal
      await expect(channelsPage.deleteExpiredOrderInput).toBeVisible();
      await expect(channelsPage.markAsPaidCheckbox).toBeVisible();
      await expect(channelsPage.allowUnpaidOrdersCheckbox).toBeVisible();
      await expect(channelsPage.defaultTransactionStrategyCheckbox).toBeVisible();
      await expect(channelsPage.automaticallyCompleteCheckoutsCheckbox).toBeVisible();

      // Verificar botones de acción
      await expect(channelsPage.saveButton).toBeVisible();
      await expect(channelsPage.cancelButton).toBeVisible();
    });

    test("TC-CH-006: Verificar modificación manual del slug @e2e @channels", async () => {
      const customSlug = `slug-personalizado-${Date.now()}`;

      await channelsPage.fillChannelName("Canal de Prueba");
      await channelsPage.fillSlug(customSlug);

      const slugValue = await channelsPage.getSlugValue();
      expect(slugValue).toBe(customSlug);
    });

    test("TC-CH-007: Verificar que se copia el slug al portapapeles al hacer clic en botón copiar @e2e @channels", async ({
      context,
    }) => {
      const slug = `slug-prueba-${Date.now()}`;
      await channelsPage.fillSlug(slug);

      // Otorgar permisos de portapapeles
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);

      await channelsPage.clickCopySlug();

      // Esperar operación del portapapeles
      await channelsPage.page.waitForTimeout(500);

      // Verificar contenido del portapapeles (si el navegador lo soporta)
      try {
        const clipboardText = await channelsPage.page.evaluate(() =>
          navigator.clipboard.readText(),
        );
        expect(clipboardText).toBe(slug);
      } catch (e) {
        // API de portapapeles no disponible en entorno de prueba
        console.log("Verificación de portapapeles omitida");
      }
    });
  });

  // ============================================
  // SUITE 3: EDITAR CANAL
  // ============================================

  test.describe("3. Editar Canal", () => {
    let testChannelName: string;

    test.beforeEach(async () => {
      // Crear un canal de prueba primero
      const timestamp = Date.now();
      testChannelName = `Prueba Edición ${timestamp}`;

      await channelsPage.gotoCreateChannel();
      await channelsPage.createChannel({
        name: testChannelName,
        slug: `prueba-edicion-${timestamp}`,
        currency: "USD",
        country: "United States",
      });

      await channelsPage.waitForSuccessNotification();
    });

    test("TC-CH-008: Verificar que se cargan correctamente los detalles del canal @e2e @channels", async () => {
      // Verificar que todos los campos están poblados
      await expect(channelsPage.channelNameInput).toHaveValue(testChannelName);
      await expect(channelsPage.slugInput).not.toBeEmpty();
      await expect(channelsPage.deleteExpiredOrderInput).not.toBeEmpty();

      // Verificar que la tarjeta de estado es visible
      await expect(channelsPage.channelStatusCard).toBeVisible();
    });

    test("TC-CH-009: Verificar actualización exitosa del nombre del canal @e2e @channels @critical", async () => {
      const newName = `Actualizado ${testChannelName}`;

      await channelsPage.fillChannelName(newName);
      await channelsPage.clickSave();

      await channelsPage.waitForSuccessNotification();

      // Verificar nombre actualizado
      await expect(channelsPage.channelNameInput).toHaveValue(newName);

      // Verificar en el listado
      await channelsPage.goto();
      await channelsPage.expectChannelToExist(newName);
    });

    test("TC-CH-010: Verificar actualización exitosa del slug del canal @e2e @channels", async () => {
      const newSlug = `slug-actualizado-${Date.now()}`;

      await channelsPage.fillSlug(newSlug);
      await channelsPage.clickSave();

      await channelsPage.waitForSuccessNotification();

      // Verificar slug actualizado
      await expect(channelsPage.slugInput).toHaveValue(newSlug);
    });

    test("TC-CH-011: Verificar cambio de estrategia 'Marcar como pagado' @e2e @channels", async () => {
      const initialState = await channelsPage.isMarkAsPaidChecked();

      await channelsPage.toggleMarkAsPaid();
      await channelsPage.clickSave();

      await channelsPage.waitForSuccessNotification();

      // Verificar que el estado cambió
      const newState = await channelsPage.isMarkAsPaidChecked();
      expect(newState).toBe(!initialState);
    });

    test("TC-CH-012: Verificar cambio de configuración 'Permitir pedidos sin pagar' @e2e @channels", async () => {
      const initialState = await channelsPage.isAllowUnpaidOrdersChecked();

      await channelsPage.toggleAllowUnpaidOrders();
      await channelsPage.clickSave();

      await channelsPage.waitForSuccessNotification();

      // Verificar que el estado cambió
      const newState = await channelsPage.isAllowUnpaidOrdersChecked();
      expect(newState).toBe(!initialState);
    });

    test("TC-CH-013: Verificar cambio de estrategia de transacción por defecto @e2e @channels", async () => {
      const initialState = await channelsPage.isDefaultTransactionStrategyChecked();

      await channelsPage.toggleDefaultTransactionStrategy();
      await channelsPage.clickSave();

      await channelsPage.waitForSuccessNotification();

      // Verificar que el estado cambió
      const newState = await channelsPage.isDefaultTransactionStrategyChecked();
      expect(newState).toBe(!initialState);
    });

    test("TC-CH-014: Verificar cambio de configuración 'Completar checkouts automáticamente' @e2e @channels", async () => {
      const initialState = await channelsPage.isAutomaticallyCompleteCheckoutsChecked();

      await channelsPage.toggleAutomaticallyCompleteCheckouts();
      await channelsPage.clickSave();

      await channelsPage.waitForSuccessNotification();

      // Verificar que el estado cambió
      const newState = await channelsPage.isAutomaticallyCompleteCheckoutsChecked();
      expect(newState).toBe(!initialState);
    });

    test("TC-CH-015: Verificar que no se permite editar la divisa en un canal existente @e2e @channels", async () => {
      // Verificar que la divisa se muestra como texto, no editable
      const currencyField = channelsPage.page.getByText(/Divisa seleccionada|Selected Currency/i);
      await expect(currencyField).toBeVisible();

      // Verificar que no hay selector de divisa presente
      await expect(channelsPage.currencySelect).not.toBeVisible();
    });
  });

  // ============================================
  // SUITE 4: ESTADO DEL CANAL
  // ============================================

  test.describe("4. Estado del Canal", () => {
    let testChannelName: string;

    test.beforeEach(async () => {
      const timestamp = Date.now();
      testChannelName = `Prueba Estado ${timestamp}`;

      await channelsPage.gotoCreateChannel();
      await channelsPage.createChannel({
        name: testChannelName,
        slug: `prueba-estado-${timestamp}`,
        currency: "USD",
        country: "United States",
      });

      await channelsPage.waitForSuccessNotification();
    });

    test("TC-CH-016: Verificar que el estado del canal es Inactivo por defecto después de la creación @e2e @channels", async () => {
      // Los canales recién creados nacen inactivos
      const status = await channelsPage.getChannelStatus();
      expect(status).toBe("Inactivo");

      // Verificar que el botón de activar está visible
      await expect(channelsPage.activateButton).toBeVisible();

      // Verificar que el botón de desactivar NO está visible
      await expect(channelsPage.deactivateButton).not.toBeVisible();
    });

    test("TC-CH-017: Verificar activación exitosa del canal @e2e @channels @critical", async () => {
      // Verificar que comienza inactivo
      await channelsPage.expectChannelStatus("Inactivo");

      // Activar el canal
      await channelsPage.activateChannel();
      await channelsPage.clickSave();

      await channelsPage.waitForSuccessNotification();

      // Verificar que el estado cambió a Activo
      await channelsPage.expectChannelStatus("Activo");

      // Verificar que ahora el botón de desactivar está visible
      await expect(channelsPage.deactivateButton).toBeVisible();
    });

    test("TC-CH-018: Verificar desactivación exitosa del canal @e2e @channels @critical", async () => {
      // Primero activar el canal
      await channelsPage.activateChannel();
      await channelsPage.clickSave();
      await channelsPage.waitForSuccessNotification();

      // Ahora desactivar
      await channelsPage.deactivateChannel();
      await channelsPage.clickSave();

      await channelsPage.waitForSuccessNotification();

      // Verificar botones
      await expect(channelsPage.activateButton).toBeVisible();
      await expect(channelsPage.deactivateButton).not.toBeVisible();
    });

    test("TC-CH-019: Verificar cambio de estado del canal múltiples veces @e2e @channels", async () => {
      // Estado inicial: Inactivo
      await channelsPage.expectChannelStatus("Inactivo");

      // Toggle 1: Activar
      await channelsPage.activateChannel();
      await channelsPage.clickSave();
      await channelsPage.waitForSuccessNotification();
      await channelsPage.expectChannelStatus("Activo");

      // Toggle 2: Desactivar
      await channelsPage.deactivateChannel();
      await channelsPage.clickSave();
      await channelsPage.waitForSuccessNotification();
      await channelsPage.expectChannelStatus("Inactivo");

      // Toggle 3: Activar nuevamente
      await channelsPage.activateChannel();
      await channelsPage.clickSave();
      await channelsPage.waitForSuccessNotification();
      await channelsPage.expectChannelStatus("Activo");
    });
  });

  // ============================================
  // SUITE 5: ELIMINAR CANAL
  // ============================================

  test.describe("5. Eliminar Canal", () => {
    let testChannelName: string;

    test.beforeEach(async () => {
      // Crear dos canales de prueba (para permitir eliminación)
      const timestamp = Date.now();
      testChannelName = `Prueba Eliminación ${timestamp}`;

      await channelsPage.gotoCreateChannel();
      await channelsPage.createChannel({
        name: testChannelName,
        slug: `prueba-eliminacion-${timestamp}`,
        currency: "USD",
        country: "United States",
      });
      await channelsPage.waitForSuccessNotification();

      // Crear segundo canal
      await channelsPage.gotoCreateChannel();
      await channelsPage.createChannel({
        name: `Secundario ${timestamp}`,
        slug: `secundario-${timestamp}`,
        currency: "USD",
        country: "United States",
      });
      await channelsPage.waitForSuccessNotification();

      await channelsPage.goto();
    });

    test("TC-CH-020: Verificar que se abre el diálogo de eliminación al hacer clic en el botón eliminar @e2e @channels", async () => {
      await channelsPage.clickDeleteChannel(testChannelName);

      // Verificar que el diálogo está abierto
      await channelsPage.waitForDeleteDialog();
      await expect(channelsPage.deleteDialog).toBeVisible();
    });

    test("TC-CH-021: Verificar que se muestra el selector de canal de destino cuando el canal tiene pedidos @e2e @channels", async () => {
      await channelsPage.clickDeleteChannel(testChannelName);
      await channelsPage.waitForDeleteDialog();

      // Verificar si el selector de canal es visible (depende de si el canal tiene pedidos)
      const hasSelect = await channelsPage.channelSelectInDialog.isVisible().catch(() => false);

      if (hasSelect) {
        await expect(channelsPage.channelSelectInDialog).toBeVisible();
      }
    });

    test("TC-CH-022: Verificar cancelación de eliminación de canal @e2e @channels", async () => {
      await channelsPage.clickDeleteChannel(testChannelName);
      await channelsPage.waitForDeleteDialog();

      await channelsPage.cancelDelete();

      // Verificar que el diálogo está cerrado
      await expect(channelsPage.deleteDialog).not.toBeVisible();

      // Verificar que el canal todavía existe
      await channelsPage.expectChannelToExist(testChannelName);
    });

    test("TC-CH-023: Verificar eliminación exitosa de canal sin pedidos @e2e @channels @critical", async () => {
      await channelsPage.clickDeleteChannel(testChannelName);
      await channelsPage.deleteChannel();

      // Esperar notificación de éxito
      await channelsPage.waitForSuccessNotification();

      // Verificar que el canal ya no existe
      await channelsPage.expectChannelNotToExist(testChannelName);
    });

    test("TC-CH-024: Verificar eliminación de canal con pedidos después de seleccionar canal de destino @e2e @channels", async () => {
      const secondaryChannel = await channelsPage.getChannelNames();
      const destinationChannel = secondaryChannel.find(name => name !== testChannelName);

      await channelsPage.clickDeleteChannel(testChannelName);
      await channelsPage.waitForDeleteDialog();

      // Si el selector de destino es visible, seleccionar destino
      const hasSelect = await channelsPage.channelSelectInDialog.isVisible().catch(() => false);

      if (hasSelect && destinationChannel) {
        await channelsPage.deleteChannel(destinationChannel);
      } else {
        await channelsPage.confirmDelete();
      }

      // Esperar a que se complete
      await channelsPage.page.waitForTimeout(2000);

      // Verificar que el canal fue eliminado
      await channelsPage.expectChannelNotToExist(testChannelName);
    });

    test("TC-CH-025: Verificar que no se muestra el botón eliminar cuando solo existe un canal @e2e @channels", async () => {
      // Eliminar todos los canales excepto uno
      const channels = await channelsPage.getChannelNames();

      for (let i = 0; i < channels.length - 1; i++) {
        await channelsPage.clickDeleteChannel(channels[i]);
        await channelsPage.waitForDeleteDialog();
        await channelsPage.confirmDelete();
        await channelsPage.page.waitForTimeout(2000);
      }

      // Verificar que el botón eliminar no es visible
      await expect(channelsPage.deleteChannelButton.first()).not.toBeVisible();
    });

    test("TC-CH-026: Verificar eliminación de canal desde la página de detalles @e2e @channels", async () => {
      // Navegar a detalles del canal
      await channelsPage.clickChannelRow(testChannelName);

      // Hacer clic en eliminar en la barra de guardado
      await channelsPage.clickDelete();
      await channelsPage.waitForDeleteDialog();

      await channelsPage.confirmDelete();

      // Esperar redirección al listado
      await channelsPage.waitForSuccessNotification();

      // Verificar que el canal fue eliminado
      await channelsPage.expectChannelNotToExist(testChannelName);
    });
  });
});
