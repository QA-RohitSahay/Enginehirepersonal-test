import { test } from "@playwright/test";
import LoginPage from "../../pages/Login_page/login_page_helpers";
import CandidatesPaymentsPage from "../../pages/dashboard/candidates_page/candidates_payments_helpers";
import DashboardHelpers from "../../pages/dashboard/dashboard_helpers";
import { Constants } from "../../utils/constants";

test.describe("Candidate Payments", () => {

  const Candidate_Name = "Automation test Please do not delete";

  let login: LoginPage;
  let candidatesPaymentsPage: CandidatesPaymentsPage;
  let dashboard: DashboardHelpers;

  test.beforeEach(async ({ page }, testInfo) => {
    login = new LoginPage(page);
    candidatesPaymentsPage = new CandidatesPaymentsPage(page);
    dashboard = new DashboardHelpers(page);

    const { loginPath, credentials } =
      Constants.getLoginConfig(testInfo.project.name);

    await login.userLogin(
      loginPath,
      credentials.USERNAME,
      credentials.PASSWORD
    );

    await dashboard.clickOnYesButton();
    await candidatesPaymentsPage.navigateToCandidatesTab();
    await candidatesPaymentsPage.searchAndSelectCandidate(Candidate_Name);
    await candidatesPaymentsPage.navigateToPaymentsTab();
    await candidatesPaymentsPage.openAdvanceInvoiceManager();
  });

  test("[test-087] Candidate payments quick invoice generation and deletion", async ({ page }) => {

    await candidatesPaymentsPage.clickQuickInvoice();
    await candidatesPaymentsPage.clickAddCircleIcon();
    await candidatesPaymentsPage.fillInvoiceRowDetails(1, {
      item: "1",
      rate: "1",
      quantity: "1",
      discountValue: "0",
      discountPercent: "0",
      taxPercent: "0"
    });

    await candidatesPaymentsPage.clickSubmit();
    await candidatesPaymentsPage.closeInvoiceModal();
    await candidatesPaymentsPage.deleteInvoice();
    await candidatesPaymentsPage.acceptDelete();
  });

  test("[test-089] Candidate payments update invoice status", async ({ page }) => {

    await candidatesPaymentsPage.clickChangeInvoiceStatus("7452");
    await candidatesPaymentsPage.changeInvoiceStatus("Sent");
    await candidatesPaymentsPage.clickChangeInvoiceStatus("7452");
    await candidatesPaymentsPage.changeInvoiceStatus("Not Sent");
    await candidatesPaymentsPage.verifyInvoiceStatus("7452", "Not Sent");
  });
});
