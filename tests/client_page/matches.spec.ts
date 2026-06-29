import { expect, test, Page } from "@playwright/test";
import LoginPage from "../../pages/Login_page/login_page_helpers";
import ClientPage from "../../pages/dashboard/client_page/client_page_helpers";
import CandidatesPage from "../../pages/dashboard/candidates_page/candidiates_page_helpers";
import MatchesPage from "../../pages/dashboard/matches_page/matches_page_helpers";
import DashboardHelpers from "../../pages/dashboard/dashboard_helpers";
import { Constants } from "../../utils/constants";

test.describe("Client Matches", () => {

    const CLIENT_NAME = MatchesPage.CLIENT_NAME;

    let login: LoginPage;
    let clientPage: ClientPage;
    let candidatesPage: CandidatesPage;
    let matchesPage: MatchesPage;
    let dashboard: DashboardHelpers;
    let candidateEmail: string;
    let candidatePhoneNumber: string;
    let candidateFullName: string;
    let secondCandidateEmail: string;

    test.beforeEach(async ({ page }, testInfo) => {
        secondCandidateEmail = "";

        login = new LoginPage(page);
        clientPage = new ClientPage(page);
        candidatesPage = new CandidatesPage(page);
        matchesPage = new MatchesPage(page);
        dashboard = new DashboardHelpers(page);

        const { loginPath, credentials } =
            Constants.getLoginConfig(testInfo.project.name);

        await login.userLogin(
            loginPath,
            credentials.USERNAME,
            credentials.PASSWORD
        );

        await expect(page).toHaveURL(/.*agent-dashboard/);
        await dashboard.clickOnYesButton();
        await matchesPage.waitForOverlayDialogToHide();

        // Create unique candidate for every execution
        const candidateDetails = MatchesPage.generateCandidateDetails();
        candidateEmail = candidateDetails.email;
        candidatePhoneNumber = candidateDetails.phoneNumber;
        candidateFullName = candidateDetails.fullName;

        const candidateFirstName = candidateDetails.firstName;
        const candidateLastName = candidateDetails.lastName;

        await matchesPage.navigateToCandidateSection();

        await candidatesPage.createNewCandidate(
            candidateEmail,
            candidatePhoneNumber,
            candidateFirstName,
            candidateLastName,
            testInfo.project.name
        );

        await candidatesPage.clickOnCloseButton();
        await matchesPage.navigateToClientSection(testInfo.project.name);
        await clientPage.searchForClient(CLIENT_NAME);
        await clientPage.clickOnClientPage(CLIENT_NAME);
    });

    test.afterEach(async ({ page }) => {
        // Close client modal if open
        if (await matchesPage.isClientModalVisible()) {
            await clientPage.clickOnCloseButton().catch(() => { });
        }

        if (candidateEmail) {
            await matchesPage.navigateToCandidateSection();
            await page.reload();
            await dashboard.clearAllSearchFilters();
            await candidatesPage.searchCandidateByEmail(candidateEmail);
            await candidatesPage.deleteCandidateFromTheTable();
        }

        if (secondCandidateEmail) {
            await matchesPage.navigateToCandidateSection();
            await page.reload();
            await dashboard.clearAllSearchFilters();
            await candidatesPage.searchCandidateByEmail(secondCandidateEmail);
            await candidatesPage.deleteCandidateFromTheTable();
        }
    });

    test("[test-071] Add and Delete candidate match", async ({ page }) => {

        await matchesPage.addMatchWithStatus(
            candidateEmail,
            MatchesPage.STATUSES.POTENTIAL_FIT,
            candidateEmail
        );

        await matchesPage.validateMatchAdded(
            candidateFullName
        );

        await matchesPage.deleteMatchCard(candidateFullName);

        await matchesPage.validateMatchDeleted(
            candidateFullName
        );
    });

    test("[test-077] Add and Delete candidate match with status Declined", async ({ page }) => {

        await matchesPage.addMatchWithStatus(
            candidateEmail,
            MatchesPage.STATUSES.DECLINED,
            candidateEmail
        );

        await matchesPage.validateMatchAdded(
            candidateFullName
        );

        await matchesPage.deleteMatchCard(candidateFullName);

        await matchesPage.validateMatchDeleted(
            candidateFullName
        );
    });

    test("[test-078] Add and Delete candidate match with status Not Interested After Interview", async ({ page }) => {

        await matchesPage.addMatchWithStatus(
            candidateEmail,
            MatchesPage.STATUSES.NOT_INTERESTED_AFTER_INTERVIEW,
            candidateEmail
        );

        await matchesPage.validateMatchAdded(
            candidateFullName
        );

        await matchesPage.deleteMatchCard(candidateFullName);

        await matchesPage.validateMatchDeleted(
            candidateFullName
        );
    });

    test("[test-084] Add and Delete candidate matches with different statuses", async ({ page }) => {
        await matchesPage.clickOnAdminTab();
        await matchesPage.clickOnMatchesTab();
        await matchesPage.waitForOverlayToDisappear();

        // 1. Hired
        await matchesPage.addMatchWithoutNavigation(
            candidateEmail,
            MatchesPage.STATUSES.HIRED,
            candidateEmail
        );
        await matchesPage.validateMatchAdded(candidateFullName);
        await matchesPage.deleteMatch();
        await matchesPage.validateMatchDeleted(candidateFullName);

        // 2. Declined
        await matchesPage.addMatchWithoutNavigation(
            candidateEmail,
            MatchesPage.STATUSES.DECLINED,
            candidateEmail
        );
        await matchesPage.validateMatchAdded(candidateFullName);
        await matchesPage.deleteMatch();
        await matchesPage.validateMatchDeleted(candidateFullName);

        // 3. Hired - On Holiday
        await matchesPage.addMatchWithoutNavigation(
            candidateEmail,
            MatchesPage.STATUSES.HIRED_ON_HOLIDAY,
            candidateEmail
        );
        await matchesPage.validateMatchAdded(candidateFullName);
        await matchesPage.deleteMatch();
        await matchesPage.validateMatchDeleted(candidateFullName);

        // 4. Not Interested After Trial
        await matchesPage.addMatchWithoutNavigation(
            candidateEmail,
            MatchesPage.STATUSES.NOT_INTERESTED_AFTER_TRIAL,
            candidateEmail
        );
        await matchesPage.validateMatchAdded(candidateFullName);
        await matchesPage.deleteMatch();
        await matchesPage.validateMatchDeleted(candidateFullName);

        // 5. Offer Extended
        await matchesPage.addMatchWithoutNavigation(
            candidateEmail,
            MatchesPage.STATUSES.OFFER_EXTENDED,
            candidateEmail
        );
        await matchesPage.validateMatchAdded(candidateFullName);
        await matchesPage.deleteMatch();
        await matchesPage.validateMatchDeleted(candidateFullName);
    });

    test("[test-085] Adding note for the candidate from the matches section", async ({ page }) => {
        await matchesPage.clickOnAdminTab();
        await matchesPage.clickOnMatchesTab();
        await matchesPage.waitForOverlayDialogToHide();

        await matchesPage.addMatchWithoutNavigation(
            candidateEmail,
            MatchesPage.STATUSES.HIRED,
            candidateEmail
        );
        await matchesPage.validateMatchAdded(candidateFullName);
        await matchesPage.addCandidateNote(MatchesPage.CANDIDATE_NOTE);
        await matchesPage.viewCandidateNote(MatchesPage.CANDIDATE_NOTE);
        await matchesPage.deleteMatchCard(candidateFullName);
        await matchesPage.validateMatchDeleted(candidateFullName);
    });

});
