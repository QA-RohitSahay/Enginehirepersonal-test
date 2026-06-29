import BasePage from "../../../base/base_page";
import { Page } from "@playwright/test";
import { CandidatesRewardsLocators } from "./candidates_rewards_locators";

export default class CandidatesRewardsHelpers extends BasePage {
  constructor(public page: Page) {
    super(page);
  }

  async clickRewardsTab() {
    await this.clickOnElement(CandidatesRewardsLocators.rewardsTab);
  }

  async addPoints(points: string, note: string) {
    await this.clickOnElement(CandidatesRewardsLocators.addPointsButton);
    await this.fillInputField(CandidatesRewardsLocators.pointsInputField, points);
    await this.fillInputField(CandidatesRewardsLocators.noteTextArea, note);
    await this.clickOnElement(CandidatesRewardsLocators.submitButton);
  }

  async ensureResetRewardPointsExpanded() {
    const selectCutoffButton = this.page.locator(CandidatesRewardsLocators.selectCutoffButton);
    if (!(await selectCutoffButton.isVisible())) {
      await this.clickOnElement(CandidatesRewardsLocators.resetRewardPointsHeading);
      try {
        await selectCutoffButton.waitFor({ state: 'visible', timeout: 5000 });
      } catch (e) {
        await this.clickOnElement(CandidatesRewardsLocators.arrowRightIcon);
      }
    }
  }

  async resetPoints(day: string) {
    await this.clickOnElement(CandidatesRewardsLocators.selectCutoffButton);
    await this.clickOnElement(CandidatesRewardsLocators.chevronRightButton);
    await this.clickOnElement(CandidatesRewardsLocators.dayButton(day));
    await this.clickOnElement(CandidatesRewardsLocators.resetRewardPointsConfirmButton);
    await this.clickOnElement(CandidatesRewardsLocators.acceptButton);
    await this.clickOnElement(CandidatesRewardsLocators.closeResultDialogButton);
  }

  async selectItemsPerPage(option: string) {
    const itemsPerPageDropdown = this.page.locator(CandidatesRewardsLocators.itemsPerPageDropdown).filter({ hasText: '50 10 20 50 100 500 2500 No' }).locator('div').first();
    await itemsPerPageDropdown.click();
    const opt = this.page.locator(CandidatesRewardsLocators.itemsPerPageOption(option)).locator('span').first();
    await opt.click();
  }

  async clickPaginationPage(page: string) {
    await this.page.locator(CandidatesRewardsLocators.paginationPageButton(page)).click();
  }

  async clickPreviousPage() {
    await this.page.locator(CandidatesRewardsLocators.previousPageButton).click();
  }

  async clickNextPage() {
    await this.page.locator(CandidatesRewardsLocators.nextPageButton).click();
  }

  async clickRewardsTabIcon() {
    await this.page.locator(CandidatesRewardsLocators.rewardsTabIcon).getByText('emoji_events').click();
  }

  async clickEditPoints() {
    await this.clickOnElement(CandidatesRewardsLocators.editButton);
  }

  async editNumberPoints(index: number, points: string) {
    const input = this.page.locator(CandidatesRewardsLocators.numberPointsInputField).nth(index);
    await input.click();
    await input.fill(points);
  }

  async clickSubmit() {
    await this.clickOnElement(CandidatesRewardsLocators.submitButton);
  }
}
