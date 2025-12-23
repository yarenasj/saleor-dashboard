import type { Page } from "@playwright/test";
import { DeleteDialog } from "./dialogs/deleteDialog";
import { FulfillDialog } from "./dialogs/fulfillDialog";
import { AddressDialog } from "./dialogs/addressDialog";
import { RefundDialog } from "./dialogs/refundDialog";
import { BasePage } from "./basePage";
import { expect } from "@playwright/test";

export class OrderDetailsPage extends BasePage {
  readonly deleteButton;
  readonly deleteDialog: DeleteDialog;
  readonly fulfillButton;
  readonly fulfillDialog: FulfillDialog;
  readonly billingAddressEditButton;
  readonly shippingAddressEditButton;
  readonly addressDialog: AddressDialog;
  readonly refundButton;
  readonly refundDialog: RefundDialog;
  readonly addNoteButton;
  readonly addNoteTextarea;
  readonly showMoreButton;
  readonly cancelOrderButton;

  constructor(page: Page) {
    super(page);
    this.deleteButton = page.getByTestId("button-bar-delete");
    this.deleteDialog = new DeleteDialog(page);
    this.fulfillButton = page.getByTestId("order-fulfill-button");
    this.fulfillDialog = new FulfillDialog(page);
    this.billingAddressEditButton = page.getByTestId("edit-billing-address");
    this.shippingAddressEditButton = page.getByTestId("edit-shipping-address");
    this.addressDialog = new AddressDialog(page);
    this.refundButton = page.getByTestId("order-refund-button");
    this.refundDialog = new RefundDialog(page);
    this.addNoteButton = page.getByTestId("add-note-button");
    this.addNoteTextarea = page.getByTestId("add-note-textarea");
    this.showMoreButton = page.getByTestId("show-more-button");
    this.cancelOrderButton = page.getByTestId("cancel-order");
  }

  async deleteOrder() {
    const menuBtn = this.page.locator('[data-test-id="show-more-button"]');
    await expect(menuBtn).toBeVisible();
    await expect(menuBtn).toBeEnabled();
    await menuBtn.click();
    const cancelarBtn = await this.page.waitForSelector('[data-test-id="cancel-order"]');
    await cancelarBtn.click();
    await this.deleteDialog.clickDeleteButton();
  }

  async fulfillOrder({ linesToFulfill }: { linesToFulfill: { lineName: string; qty: number }[] }) {
    await this.fulfillButton.click();
    for (const { lineName, qty } of linesToFulfill) {
      const lineRow = this.page.getByText(lineName, { exact: false }).locator("..");
      const input = lineRow.getByRole("spinbutton");
      await input.fill(String(qty));
    }
    await this.fulfillDialog.confirm();
  }

  async clickEditBillingAddress() {
    await this.billingAddressEditButton.click();
  }

  async clickEditShippingAddress() {
    await this.shippingAddressEditButton.click();
  }

  async changeAddress({
    street,
    city,
    country,
    postal,
  }: {
    street: string;
    city: string;
    country: string;
    postal: string;
  }) {
    await this.addressDialog.completeAddressFormAllFields({
      addressLine1: street,
      cityName: city,
      country,
      zip: postal,
      firstName: "John",
      lastName: "Doe",
      companyName: "Company",
      phone: "1234567890",
      addressLine2: "",
      countryArea: "",
    });
  }

  async refundOrder({ amount }: { amount: string }) {
    await this.refundButton.click();
    await this.refundDialog.fillAmount(amount);
    await this.refundDialog.confirm();
  }
}
