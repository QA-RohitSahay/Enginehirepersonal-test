import { test, expect } from "@playwright/test";
import LoginPage from "../../pages/Login_page/login_page_helpers";
import CandidatesPage from "../../pages/dashboard/candidates_page/candidiates_page_helpers";
import DashboardHelpers from "../../pages/dashboard/dashboard_helpers";
import CandidatesRewardsHelpers from "../../pages/dashboard/candidates_page/candidates_rewards_helpers";
import { Constants } from "../../utils/constants";

test.describe("Candidate Rewards", () => {

  test.skip(({ baseURL }) => !baseURL?.includes('enginehire.io'), 'This test is for production only');

  test("[test-073] rewards number of points", async ({ page }, testInfo) => {
    test.skip(
      !testInfo.project.name.includes('production'),
      'This test is for production only'
    );

    const login = new LoginPage(page);
    const candidatesPage = new CandidatesPage(page);
    const dashboard = new DashboardHelpers(page);
    const candidateRewards = new CandidatesRewardsHelpers(page);

    // Login using Prod credentials
    await login.userLogin(
      "/login/858",
      Constants.USERS.armen?.USERNAME || Constants.USERS.prodAutomationUser.USERNAME,
      Constants.USERS.armen?.PASSWORD || Constants.USERS.prodAutomationUser.PASSWORD
    );

    // Dismiss optional post-login dialogs
    await dashboard.clickOnYesButton();

    // Navigate to Candidates section
    await dashboard.navigateToCandidateSection();

    // Search and click on the specific candidate
    await candidatesPage.searchCandidateByName("Automation test Please do not");
    await candidatesPage.openCandidateRowByName("Automation test Please do not");

    // Click on Rewards tab
    await candidateRewards.clickRewardsTab();

    // Add points
    await candidateRewards.addPoints('1', 'test');

    // Ensure the "Reset Reward Points" section is expanded
    await candidateRewards.ensureResetRewardPointsExpanded();

    // Select cutoff date and reset points
    await candidateRewards.resetPoints('31');
  });

  test("[test-074] rewards history pagination", async ({ page }, testInfo) => {
    test.skip(
      !testInfo.project.name.includes('production'),
      'This test is for production only'
    );

    const login = new LoginPage(page);
    const candidatesPage = new CandidatesPage(page);
    const dashboard = new DashboardHelpers(page);
    const candidateRewards = new CandidatesRewardsHelpers(page);

    // Login using Prod credentials
    await login.userLogin(
      "/login/858",
      Constants.USERS.armen?.USERNAME || Constants.USERS.prodAutomationUser.USERNAME || "gagik@enginehire.ca",
      Constants.USERS.armen?.PASSWORD || Constants.USERS.prodAutomationUser.PASSWORD || "Newpassword4444"
    );

    // Dismiss optional post-login dialogs
    await dashboard.clickOnYesButton();

    // Navigate to Candidates section
    await dashboard.navigateToCandidateSection();

    // Search and click on the specific candidate
    await candidatesPage.searchCandidateByName("Automation test Please do not");
    await candidatesPage.openCandidateRowByName("Automation test Please do not");

    // Click on Rewards tab
    await candidateRewards.clickRewardsTab();

    // Select '10' from items per page dropdown inside the candidate modal
    await candidateRewards.selectItemsPerPage('10');

    // Click on page '2' of pagination
    await candidateRewards.clickPaginationPage('2');

    // Click Previous
    await candidateRewards.clickPreviousPage();

    // Click Next
    await candidateRewards.clickNextPage();
  });

  test("[test-080] rewards edit number of points", async ({ page }, testInfo) => {
    test.skip(
      !testInfo.project.name.includes('production'),
      'This test is for production only'
    );

    const login = new LoginPage(page);
    const candidatesPage = new CandidatesPage(page);
    const dashboard = new DashboardHelpers(page);
    const candidateRewards = new CandidatesRewardsHelpers(page);

    // Login using Prod credentials
    await login.userLogin(
      "/login/858",
      Constants.USERS.armen?.USERNAME || Constants.USERS.prodAutomationUser.USERNAME || "gagik@enginehire.ca",
      Constants.USERS.armen?.PASSWORD || Constants.USERS.prodAutomationUser.PASSWORD || "Newpassword4444"
    );

    // Dismiss optional post-login dialogs
    await dashboard.clickOnYesButton();

    // Navigate to Candidates section
    await dashboard.navigateToCandidateSection();

    // Search and click on the specific candidate
    await candidatesPage.searchCandidateByName("Automation test Please do not");
    await candidatesPage.openCandidateRowByName("Automation test Please do not");

    // Edit points
    await candidateRewards.clickRewardsTab();
    await candidateRewards.clickRewardsTabIcon();
    
    await candidateRewards.clickEditPoints();
    await candidateRewards.editNumberPoints(1, '10');
    await candidateRewards.clickSubmit();
    
    await candidateRewards.clickEditPoints();
    await candidateRewards.editNumberPoints(1, '20');
    await candidateRewards.clickSubmit();
  });
});
