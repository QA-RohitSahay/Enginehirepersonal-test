import BasePage from "../../../base/base_page";
import { Page } from "@playwright/test";
import { ClientRewardsLocators } from "./client_rewards_locators";

export default class ClientRewardsHelpers extends BasePage {
  constructor(public page: Page) {
    super(page);
  }

  async clickRewardsTab() {
    await this.clickOnElement(ClientRewardsLocators.rewardsTab);
  }

  async addPoints(points: string, note: string) {
    await this.clickOnElement(ClientRewardsLocators.addPointsButton);
    await this.fillInputField(ClientRewardsLocators.pointsInputField, points);
    await this.fillInputField(ClientRewardsLocators.noteTextArea, note);
    await this.clickOnElement(ClientRewardsLocators.submitButton);
  }

  async clickHistoryTableRowPoints(note: string, points: string) {
    const locator = this.page.locator(ClientRewardsLocators.historyTableRowPoints(note, points)).first();
    await locator.click();
  }

  async ensureResetRewardPointsExpanded() {
    const selectCutoffButton = this.page.locator(ClientRewardsLocators.selectCutoffButton);
    if (!(await selectCutoffButton.isVisible())) {
      await this.clickOnElement(ClientRewardsLocators.resetRewardPointsHeading);
      try {
        await selectCutoffButton.waitFor({ state: 'visible', timeout: 5000 });
      } catch (e) {
        await this.clickOnElement(ClientRewardsLocators.arrowRightIcon);
      }
    }
  }

  async resetPoints(day: string) {
    await this.clickOnElement(ClientRewardsLocators.selectCutoffButton);
    await this.clickOnElement(ClientRewardsLocators.chevronRightButton);
    await this.clickOnElement(ClientRewardsLocators.dayButton(day));
    await this.clickOnElement(ClientRewardsLocators.resetRewardPointsConfirmButton);
    await this.clickOnElement(ClientRewardsLocators.acceptButton);
    await this.clickOnElement(ClientRewardsLocators.closeResultDialogButton);
  }

  async selectItemsPerPage(option: string) {
    const itemsPerPageDropdown = this.page.locator(ClientRewardsLocators.itemsPerPageDropdown).filter({ hasText: '50 10 20 50 100 500 2500 No' }).locator('div').first();
    await itemsPerPageDropdown.click();
    const opt = this.page.locator(ClientRewardsLocators.itemsPerPageOption(option)).locator('span').first();
    await opt.click();
  }

  async clickPaginationPage(page: string) {
    await this.page.locator(ClientRewardsLocators.paginationPageButton(page)).click();
  }

  async clickRewardsTabIcon() {
    await this.page.locator(ClientRewardsLocators.rewardsTabIcon).getByText('emoji_events').click();
  }

  async clickRewardsCardPointsText() {
    await this.clickOnElement(ClientRewardsLocators.rewardsCardPointsText);
  }

  async clickEditPoints() {
    await this.clickOnElement(ClientRewardsLocators.editButton);
  }

  async editNumberPoints(index: number, points: string) {
    const input = this.page.locator(ClientRewardsLocators.numberPointsInputField).nth(index);
    await input.click();
    await input.fill(points);
  }

  async clickSubmit() {
    await this.clickOnElement(ClientRewardsLocators.submitButton);
  }
}
