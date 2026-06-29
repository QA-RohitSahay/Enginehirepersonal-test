import { test, expect } from "@playwright/test";
import LoginPage from "../../pages/Login_page/login_page_helpers";
import ClientPage from "../../pages/dashboard/client_page/client_page_helpers";
import DashboardHelpers from "../../pages/dashboard/dashboard_helpers";
import ClientRewardsHelpers from "../../pages/dashboard/client_page/client_rewards_helpers";
import { Constants } from "../../utils/constants";

test.describe("Client Rewards", () => {

  test.skip(({ baseURL }) => !baseURL?.includes('enginehire.io'), 'This test is for production only');

  test("[test-070] rewards number of points", async ({ page }, testInfo) => {
    test.skip(
      !testInfo.project.name.includes('production'),
      'This test is for production only'
    );

    const login = new LoginPage(page);
    const clientPage = new ClientPage(page);
    const dashboard = new DashboardHelpers(page);
    const clientRewards = new ClientRewardsHelpers(page);

    // Login using Prod credentials
    await login.userLogin(
      "/login/858",
      Constants.USERS.armen?.USERNAME || Constants.USERS.prodAutomationUser.USERNAME || "gagik@enginehire.ca",
      Constants.USERS.armen?.PASSWORD || Constants.USERS.prodAutomationUser.PASSWORD || "Newpassword4444"
    );

    // Dismiss optional post-login dialogs
    await dashboard.clickOnYesButton();

    // Navigate to Clients section
    await dashboard.navigateToDashboardsSection("Clients");

    // Search and click on the specific client
    await clientPage.searchForClient("test advamce do not delete");
    await clientPage.clickOnClientPage("test advamce do not delete");

    // Click on Rewards tab
    await clientRewards.clickRewardsTab();

    // Add points
    await clientRewards.addPoints('1', 'test');

    // Interact with the newly added points row in the history table
    await clientRewards.clickHistoryTableRowPoints('test', '1');

    // Ensure the "Reset Reward Points" section is expanded
    await clientRewards.ensureResetRewardPointsExpanded();

    // Select cutoff date and reset points
    await clientRewards.resetPoints('31');
  });

  test("[test-072] rewards history pagination", async ({ page }, testInfo) => {
    test.skip(
      !testInfo.project.name.includes('production'),
      'This test is for production only'
    );

    const login = new LoginPage(page);
    const clientPage = new ClientPage(page);
    const dashboard = new DashboardHelpers(page);
    const clientRewards = new ClientRewardsHelpers(page);

    // Login using Prod credentials
    await login.userLogin(
      "/login/858",
      Constants.USERS.armen?.USERNAME || Constants.USERS.prodAutomationUser.USERNAME || "gagik@enginehire.ca",
      Constants.USERS.armen?.PASSWORD || Constants.USERS.prodAutomationUser.PASSWORD || "Newpassword4444"
    );

    // Dismiss optional post-login dialogs
    await dashboard.clickOnYesButton();

    // Navigate to Clients section
    await dashboard.navigateToDashboardsSection("Clients");

    // Search and click on the specific client
    await clientPage.searchForClient("test advamce do not delete");
    await clientPage.clickOnClientPage("test advamce do not delete");

    // Click on Rewards tab
    await clientRewards.clickRewardsTab();

    // Select '10' from items per page dropdown inside the client modal
    await clientRewards.selectItemsPerPage('10');

    // Click on page '2' of pagination
    await clientRewards.clickPaginationPage('2');
  });

  test("[test-079] rewards edit number of points", async ({ page }, testInfo) => {
    test.skip(
      !testInfo.project.name.includes('production'),
      'This test is for production only'
    );

    const login = new LoginPage(page);
    const clientPage = new ClientPage(page);
    const dashboard = new DashboardHelpers(page);
    const clientRewards = new ClientRewardsHelpers(page);

    // Login using Prod credentials
    await login.userLogin(
      "/login/858",
      Constants.USERS.armen?.USERNAME || Constants.USERS.prodAutomationUser.USERNAME || "gagik@enginehire.ca",
      Constants.USERS.armen?.PASSWORD || Constants.USERS.prodAutomationUser.PASSWORD || "Newpassword4444"
    );

    // Dismiss optional post-login dialogs
    await dashboard.clickOnYesButton();

    // Navigate to Clients section
    await dashboard.navigateToDashboardsSection("Clients");

    // Search and click on the specific client
    await clientPage.searchForClient("test advamce do not delete");
    await clientPage.clickOnClientPage("test advamce do not delete");

    // Edit point values
    await clientRewards.clickRewardsTabIcon();
    await clientRewards.clickRewardsCardPointsText();
    
    await clientRewards.clickEditPoints();
    await clientRewards.editNumberPoints(1, '20');
    await clientRewards.clickSubmit();
    
    await clientRewards.clickEditPoints();
    await clientRewards.editNumberPoints(1, '10');
    await clientRewards.clickSubmit();
  });
});
