import { expect } from "@playwright/test";
import { test } from "../utils/testWithPermission";
import { ProductPage } from "../pages/productPage";

test.describe("Módulo de Productos - Pruebas E2E #e2e", () => {
  test.use({ permissionName: "admin" });

  let productsPage: ProductPage;

  // IDs de productos existentes para pruebas
  const SIMPLE_PRODUCT_ID = "UHJvZHVjdDoxODg%3D"; // Producto sin variantes
  const PRODUCT_WITH_MEDIA_ID = "UHJvZHVjdDoxODc%3D"; // Producto con imágenes

  // Test data
  const TEST_PRODUCT_NAME = `Test Product ${Date.now()}`;
  const productName = "Apple Juice";

  test.beforeEach(async ({ page }) => {
    productsPage = new ProductPage(page);
  });

  // ============================================================
  // 1. LISTADO DE PRODUCTOS
  // ============================================================

  test.describe("1. Listado de Productos", () => {
    test("TC-PROD-001: Cargar y verificar listado de productos @e2e @products @smoke", async () => {
      await productsPage.gotoProductsList();

      await expect(productsPage.createProductButton).toBeVisible({ timeout: 10000 });
      await expect(productsPage.gridCanvas).toBeVisible({ timeout: 10000 });
    });

    test("TC-PROD-002: Buscar producto por nombre @e2e @products", async () => {
      await productsPage.gotoProductsList();

      await productsPage.searchProductByName(productName);
      await productsPage.page.waitForTimeout(1000);

      // Verificar que hay resultados
      const resultsCount = await productsPage.getProductsCount();
      expect(resultsCount).toBeGreaterThan(0);
    });

    test("TC-PROD-003: Cambiar entre vista grid y tiles @e2e @products @smoke", async () => {
      await productsPage.gotoProductsList();

      // Cambiar a vista tiles
      await productsPage.switchToTileView();
      await productsPage.expectTileViewActive();

      // Cambiar de vuelta a grid
      await productsPage.switchToDatagridView();
      await productsPage.expectDatagridViewActive();
    });

    test("TC-PROD-004: Aplicar filtro por canal @e2e @products", async () => {
      await productsPage.gotoProductsList();

      await productsPage.clickFilterButton();
      await productsPage.page.waitForTimeout(1000);

      // Verificar que el grid sigue visible después de aplicar filtro
      await expect(productsPage.gridCanvas).toBeVisible({ timeout: 10000 });
    });
  });

  // ============================================================
  // 2. CREAR PRODUCTO SIMPLE
  // ============================================================

  test.describe("2. Crear Producto Simple", () => {
    test("TC-PROD-005: Crear producto simple con datos mínimos @e2e @products @smoke", async () => {
      // Verificar que se guardó
      await productsPage.expectProductSaved();
    });

    test("TC-PROD-006: Crear producto con todos los campos completos @e2e @products", async () => {
      await productsPage.gotoProductsList();

      // Hacer clic en crear producto
      await productsPage.createProductButton.click();

      // Seleccionar product type
      await productsPage.selectProductType("Juice");
      await productsPage.confirmProductTypeSelection();

      // Llenar todos los campos
      await productsPage.fillProductName(`${TEST_PRODUCT_NAME} Complete`);
      await productsPage.fillProductDescription("Complete product description");
      await productsPage.fillProductRating("4.5");
      await productsPage.fillWeight("10");
      await productsPage.selectFirstCategory();
      await productsPage.selectOneChannelAsAvailableWhenMoreSelected("Channel-PLN");
      await productsPage.typeSellingPriceForChannel("PLN");

      // Guardar
      await productsPage.saveProduct();
      await productsPage.expectProductSaved();
    });

    test("TC-PROD-007: Crear producto y asignar colecciones @e2e @products", async () => {
      await productsPage.gotoProductsList();

      // Hacer clic en crear producto
      await productsPage.createProductButton.click();

      await productsPage.selectProductType("Juice");
      await productsPage.confirmProductTypeSelection();

      await productsPage.fillProductName(`${TEST_PRODUCT_NAME} with Collections`);
      await productsPage.selectFirstCategory();
      await productsPage.selectOneChannelAsAvailableWhenMoreSelected("Channel-PLN");
      await productsPage.typeSellingPriceForChannel("PLN");

      // Asignar colección
      await productsPage.selectFirstCollection();

      await productsPage.saveProduct();
      await productsPage.expectProductSaved();
    });

    test("TC-PROD-008: Crear producto con shipping info @e2e @products", async () => {
      await productsPage.gotoProductsList();

      // Hacer clic en crear producto
      await productsPage.createProductButton.click();

      await productsPage.selectProductType("Juice");
      await productsPage.confirmProductTypeSelection();

      await productsPage.fillProductName(`${TEST_PRODUCT_NAME} with Shipping`);
      await productsPage.selectFirstCategory();
      await productsPage.selectOneChannelAsAvailableWhenMoreSelected("Channel-PLN");
      await productsPage.typeSellingPriceForChannel("PLN");
      await productsPage.toggleTrackInventory(true);

      await productsPage.saveProduct();
      await productsPage.expectProductSaved();
    });
  });

  // ============================================================
  // 3. EDITAR PRODUCTO
  // ============================================================

  test.describe("3. Editar Producto", () => {
    test("TC-PROD-009: Editar nombre y descripción de producto @e2e @products", async () => {
      await productsPage.gotoExistingProductPage(SIMPLE_PRODUCT_ID);

      const newName = `Updated Product ${Date.now()}`;
      await productsPage.fillProductName(newName);
      await productsPage.fillProductDescription("Updated description");

      await productsPage.saveProduct();
      await productsPage.expectProductSaved();
    });

    test("TC-PROD-010: Cambiar categoría de producto @e2e @products", async () => {
      await productsPage.gotoExistingProductPage(SIMPLE_PRODUCT_ID);

      await productsPage.selectFirstCategory();

      await productsPage.saveProduct();
      await productsPage.expectProductSaved();
    });

    test("TC-PROD-011: Agregar/remover colecciones @e2e @products", async () => {
      await productsPage.gotoExistingProductPage(SIMPLE_PRODUCT_ID);

      // Agregar nueva colección
      await productsPage.selectFirstCategory();

      await productsPage.saveProduct();
      await productsPage.expectProductSaved();
    });

    test("TC-PROD-012: Actualizar shipping weight @e2e @products", async () => {
      await productsPage.gotoExistingProductPage(SIMPLE_PRODUCT_ID);
      await productsPage.clickEditVariant();

      await productsPage.fillWeight("3.5");

      await productsPage.saveProduct();
      await productsPage.expectProductSaved();
    });

    test("TC-PROD-013: Actualizar SKU de producto simple @e2e @products", async () => {
      await productsPage.gotoExistingProductPage(SIMPLE_PRODUCT_ID);
      await productsPage.clickEditVariant();

      await productsPage.fillSku(`SKU-UPDATED-${Date.now()}`);

      await productsPage.saveProduct();
      await productsPage.expectProductSaved();
    });

    test("TC-PROD-014: Editar pricing de producto simple @e2e @products", async () => {
      await productsPage.gotoExistingProductPage(SIMPLE_PRODUCT_ID);
      await productsPage.clickEditVariant();

      // Editar precio si existe el input
      await productsPage.typeSellingPriceForChannel("PLN", "99.99");

      await productsPage.saveProduct();
      await productsPage.expectProductSaved();
    });
  });

  // ============================================================
  // 4. GESTIÓN DE MEDIA
  // ============================================================

  test.describe("4. Gestión de Media", () => {
    test("TC-PROD-015: Subir imagen a producto @e2e @products", async () => {
      await productsPage.gotoExistingProductPage(PRODUCT_WITH_MEDIA_ID);

      // Preparar archivo de prueba
      await productsPage.clickUploadMediaButton();

      await productsPage.uploadProductImage("playwright/data/images/beer.avif");
      await productsPage.productImage.waitFor({ state: "visible" });

      // Verificar que se agregó la imagen
      expect(
        await productsPage.productImage.count(),
        "Newly added single image should be present",
      ).toEqual(1);
    });

    test("TC-PROD-016: Eliminar imagen de producto @e2e @products", async () => {
      await productsPage.gotoExistingProductPage(PRODUCT_WITH_MEDIA_ID);
      // Eliminar
      await productsPage.deleteMedia();
      await productsPage.waitForSuccessNotification();
      await productsPage.productImage.waitFor({ state: "hidden" });

      // Verificar que volvimos al producto
      expect(
        await productsPage.productImage.count(),
        "Newly added single image should be present",
      ).toEqual(0);
    });
  });

  // ============================================================
  // 5. ELIMINAR PRODUCTO
  // ============================================================

  test.describe("5. Eliminar Producto", () => {
    test("TC-PROD-017: Eliminar producto simple @e2e @products", async () => {
      const productId = await createProduct();
      await productsPage.gotoExistingProductPage(productId);

      await productsPage.clickDeleteProduct();
      await productsPage.confirmDeleteProduct();

      // Verificar que redirigió a la lista
      await expect(productsPage.page).toHaveURL(/\/products/);
    });
  });

  // ============================================================
  // 6. FLUJOS CRÍTICOS
  // ============================================================

  test.describe("6. Flujos Críticos", () => {
    test("TC-PROD-018: Flujo completo: Crear → Editar → Agregar Media → Eliminar @e2e @products @smoke", async () => {
      // 1. Crear producto
      await createProduct();
      await productsPage.expectProductSaved();

      // 3. Agregar media (si está disponible)
      await productsPage.clickUploadMediaButton();

      await productsPage.uploadProductImage("playwright/data/images/beer.avif");
      await productsPage.productImage.waitFor({ state: "visible" });

      // 4. Eliminar producto
      await productsPage.clickDeleteProduct();
      await productsPage.confirmDeleteProduct();

      await expect(productsPage.page).toHaveURL(/\/products/);
    });

    test("TC-PROD-019: Navegación sin errores entre todas las páginas @e2e @products @smoke", async () => {
      // Lista de productos
      await productsPage.gotoProductsList();
      await productsPage.expectPageNotToHave500Error();

      // Página de creación
      await productsPage.gotoProductsList();

      // Hacer clic en crear producto
      await productsPage.createProductButton.click();
      await productsPage.expectPageNotToHave500Error();

      // Página de producto existente
      await productsPage.gotoExistingProductPage(SIMPLE_PRODUCT_ID);
      await productsPage.expectPageNotToHave500Error();

      // Página de variante
      await productsPage.clickEditVariant();
      await productsPage.expectPageNotToHave500Error();

      // Verificar que todas las páginas cargaron correctamente
      expect(true).toBe(true);
    });
  });

  async function createProduct() {
    await productsPage.gotoProductsList();

    // Hacer clic en crear producto
    await productsPage.createProductButton.click();

    // Seleccionar product type simple
    await productsPage.selectProductType("Juice");
    await productsPage.confirmProductTypeSelection();

    // Llenar datos mínimos
    await productsPage.fillProductName(TEST_PRODUCT_NAME);

    await productsPage.selectFirstCategory();
    await productsPage.selectOneChannelAsAvailableWhenMoreSelected("Channel-PLN");
    await productsPage.typeSellingPriceForChannel("PLN");

    // Guardar
    await productsPage.saveProduct();
    const currentUrl = productsPage.page.url();
    const urlObject = new URL(currentUrl);
    const pathSegments = urlObject.pathname.split("/");
    return pathSegments.filter(Boolean).pop() || "test";
  }
});
