import { URL_LIST } from "@data/url";
import type { Page } from "@playwright/test";
import { BasePage } from "@pages/basePage";
import { DeleteDialog } from "./dialogs/deleteDialog";
import { OrderCreateDialog } from "./dialogs/orderCreateDialog";
import { RightSideDetailsPage } from "./pageElements/rightSideDetailsSection";
import { AddressDialog } from "./dialogs/addressDialog";
import { ShippingAddressDialog } from "./dialogs/shippingMethodDialog";
import { MarkOrderAsPaidDialog } from "./dialogs/markOrderAsPaidDialog";
import { AddProductsDialog } from "./dialogs/addProductsDialog";

export class OrdersPage extends BasePage {
  readonly page: Page;
  readonly addOrderButton;
  readonly deleteDialog: DeleteDialog;
  readonly orderCreateDialog: OrderCreateDialog;
  readonly rightSideDetailsPage: RightSideDetailsPage;
  readonly addressDialog: AddressDialog;
  readonly shippingAddressDialog: ShippingAddressDialog;
  readonly addProducts;
  readonly finalizeButton;
  readonly addRefundButton;
  readonly addShippingCarrierLink;
  readonly markAsPaidButton;
  readonly markOrderAsPaidDialog: MarkOrderAsPaidDialog;
  readonly fulfillButton;
  readonly addProductsDialog: AddProductsDialog;

  constructor(page: Page) {
    super(page);
    this.page = page;
    this.addOrderButton = page.getByTestId("create-order-button");
    this.deleteDialog = new DeleteDialog(page);
    this.orderCreateDialog = new OrderCreateDialog(page);
    this.rightSideDetailsPage = new RightSideDetailsPage(page);
    this.addressDialog = new AddressDialog(page);
    this.shippingAddressDialog = new ShippingAddressDialog(page);
    this.addProducts = page.getByTestId("add-products-button");
    this.finalizeButton = page.getByTestId("button-bar-confirm");
    this.addRefundButton = page.getByTestId("refund-button");
    this.addShippingCarrierLink = page.getByTestId("add-shipping-carrier");
    this.markAsPaidButton = page.getByTestId("markAsPaidButton");
    this.markOrderAsPaidDialog = new MarkOrderAsPaidDialog(page);
    this.fulfillButton = page.getByTestId("fulfill-button");
    this.addProductsDialog = new AddProductsDialog(page);
  }

  async gotoListView() {
    await this.page.goto(URL_LIST.orders);
    await this.waitForDatagridLoaderToDisappear();
  }

  async gotoDraftListView() {
    await this.page.goto(URL_LIST.draftOrders);
    await this.waitForDatagridLoaderToDisappear();
  }

  async goToExistingOrderPage(orderId: string) {
    const orderLink = URL_LIST.orders + orderId;

    console.log("Navigating to order details view: " + orderLink);
    await this.page.goto(orderLink);
    await this.waitForDOMToFullyLoad();
  }

  async assertOrderInList(orderNumberOrEmail: string) {
    await this.assertRowExistsByText(orderNumberOrEmail);
  }

  async assertOrderNotInList(orderNumberOrEmail: string) {
    const indexes = await this.findRowIndexBasedOnText([orderNumberOrEmail]);
    if (indexes.length > 0) {
      throw new Error(`Order "${orderNumberOrEmail}" still exists in grid after delete.`);
    }
  }

  async clickOrderRow(orderNumberOrEmail: string) {
    await this.clickListRowBasedOnContainingText(orderNumberOrEmail);
  }

  async checkListRowsBasedOnOrderNumbers(numbers: string[]) {
    await this.checkListRowsBasedOnContainingText(numbers);
  }

  async clickBulkDeleteButton() {
    await this.clickBulkDeleteGridRowsButton();
  }

  async clickAddShippingCarrierButton() {
    await this.addShippingCarrierLink.click();
  }

  async clickAddProductsButton() {
    await this.addProducts.click();
  }

  async clickFinalizeButton() {
    await this.finalizeButton.click({ timeout: 90000 });
  }

  async clickMarkAsPaidButton() {
    await this.markAsPaidButton.waitFor({ state: "visible", timeout: 60000 });
    await this.markAsPaidButton.click();
  }

  async clickFulfillButton() {
    await this.fulfillButton.click();
  }
}
