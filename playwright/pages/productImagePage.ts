import type { Page } from "@playwright/test";
import path from "path";

export class ProductImagePage {
  readonly page: Page;

  constructor(page: Page,
    readonly uploadSavedImagesButton = page.getByTestId("upload-images"),
  ) {
    this.page = page;
  }

  async uploadImage(imagePath: string) {
    const fileChooserPromise = this.page.waitForEvent("filechooser");
  
      await this.clickUploadImagesButton();
  
      const fileChooser = await fileChooserPromise;
  
      await fileChooser.setFiles(path.join("playwright/data/images/", imagePath));
      await this.page.waitForLoadState("domcontentloaded");
  }

    async clickUploadImagesButton() {
    await this.uploadSavedImagesButton.click();
  }
  
  async expectImageVisible(filename: string) {
    await this.page.getByAltText(filename).waitFor({ state: "visible", timeout: 7000 });
  }
}