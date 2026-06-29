import BasePage from "../../../base/base_page";
import { expect, Page } from "@playwright/test";
import { MatchesPageLocators } from "./matches_page_locators";
import { Constants } from "../../../utils/constants";

export default class MatchesPage extends BasePage {
    static readonly CLIENT_NAME = "Test Automation Do Not Delete";
    static readonly DASHBOARD_SECTION = "Clients";
    static readonly CANDIDATE_NOTE = "test123";
    static readonly CANDIDATE_FIRSTNAME_PREFIX = "Auto";
    static readonly CANDIDATE_LASTNAME_PREFIX = "User";

    static readonly STATUSES = {
        POTENTIAL_FIT: "Potential Fit",
        DECLINED: "Declined",
        NOT_INTERESTED_AFTER_INTERVIEW: "Not Interested After Interview",
        HIRED: "Hired",
        HIRED_ON_HOLIDAY: "Hired - On Holiday",
        NOT_INTERESTED_AFTER_TRIAL: "Not Interested After Trial",
        OFFER_EXTENDED: "Offer Extended"
    } as const;

    static generateCandidateDetails() {
        const randomString = Constants.generateRandomString();
        const firstName = `${this.CANDIDATE_FIRSTNAME_PREFIX}${randomString.substring(0, 4)}`;
        const lastName = `${this.CANDIDATE_LASTNAME_PREFIX}${randomString.substring(4, 8)}`;
        return {
            email: `${randomString}${Constants.USERS.testEmail.USERNAME}`,
            phoneNumber: Constants.generateRandomPhoneNumber(),
            firstName,
            lastName,
            fullName: `${firstName} ${lastName}`
        };
    }

    constructor(public page: Page) {
        super(page);
    }

    async navigateToCandidateSection() {
        const selector = `.collapse.navbar-collapse ul span  span`;
        const tab = this.page.locator(selector, { hasText: 'Candidates' }).first();

        try {
            await tab.click({ timeout: 10000 });
        } catch (error) {
            console.log(`Navigation click on Candidates was intercepted, checking for error modals. Error: ${error}`);
            
            const closeBtn = this.page.locator('[data-test-id="modal-dialog-close-button"]').first();
            if (await closeBtn.isVisible().catch(() => false)) {
                console.log("Found blocking modal dialog close button. Clicking it to dismiss error...");
                await closeBtn.click({ force: true }).catch(() => {});
                await this.page.waitForTimeout(1000);
            }

            await tab.click();
        }
    }

    async navigateToClientSection(projectName: string) {
        const isStaging = projectName.includes("staging") || projectName.includes("stage");
        const sectionName = isStaging ? "Families" : "Clients";
        
        const selector = `.collapse.navbar-collapse ul span  span`;
        const tab = this.page.locator(selector, { hasText: sectionName }).first();

        try {
            await tab.click({ timeout: 10000 });
        } catch (error) {
            console.log(`Navigation click on ${sectionName} was intercepted, checking for error modals. Error: ${error}`);
            
            const closeBtn = this.page.locator('[data-test-id="modal-dialog-close-button"]').first();
            if (await closeBtn.isVisible().catch(() => false)) {
                console.log("Found blocking modal dialog close button. Clicking it to dismiss error...");
                await closeBtn.click({ force: true }).catch(() => {});
                await this.page.waitForTimeout(1000);
            }

            await tab.click();
        }
    }

    async waitForNetworkIdle() {
        await this.page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => { });
    }

    async clickOnAdminTab() {
        const element = this.page.locator(MatchesPageLocators.adminTab);
        await expect(element).toBeVisible({ timeout: 20000 });
        await element.click({ timeout: 20000 });
    }

    async clickOnMatchesTab() {
        const element = this.page.locator(MatchesPageLocators.matchesTab);
        await expect(element).toBeVisible({ timeout: 20000 });
        await element.click({ timeout: 20000 });
    }

    async clickOnAddCandidateButton() {
        const element = this.page.locator(MatchesPageLocators.addCandidateButton);
        await expect(element).toBeVisible({ timeout: 20000 });
        await element.click({ timeout: 20000 });
    }

    async selectCandidate(candidateEmail: string, optionText?: string) {
        let searchText = candidateEmail;
        if (optionText) {
            searchText = optionText.trim();
            if (searchText.toLowerCase().includes('test candidate')) {
                searchText = 'test candidate';
            } else {
                searchText = searchText.replace(/[\s-]+$/, '');
            }
        } else if (candidateEmail.includes('@')) {
            searchText = 'test candidate';
        }

        let textToSelect = optionText || 'test candidate';
        if (textToSelect.includes('testcandidate@gmail.com') || textToSelect.includes('test candidate')) {
            textToSelect = 'test candidate';
        }

        const modal = this.page.locator(MatchesPageLocators.noteDialogModal).first();
        await expect(modal).toBeVisible({ timeout: 20000 });

        const dropdown = modal.locator(MatchesPageLocators.candidateDropdown).first();
        await expect(dropdown).toBeVisible({ timeout: 20000 });
        await dropdown.click({ timeout: 20000 });

        const searchField = modal.locator(MatchesPageLocators.candidateSearchField).first();
        await expect(searchField).toBeVisible({ timeout: 20000 });
        await searchField.fill(searchText, { timeout: 20000 });

        const option = modal.locator(`//span[contains(., "${textToSelect}")]`).first();
        await expect(option).toBeVisible({ timeout: 20000 });
        await option.click({ timeout: 20000 });
    }

    async selectFavoriteCategory() {
        await this.selectStatus("Favorite");
    }

    async clickOnAddButton() {
        const button = this.page
            .locator(MatchesPageLocators.noteDialogModal)
            .first()
            .getByRole('button', { name: 'Add' });
        await expect(button).toBeVisible({ timeout: 20000 });
        await button.click({ timeout: 20000 });

        // Wait for the save to complete before proceeding
        await this.waitForNetworkIdle();
    }

    async closeMatchModal() {
        await this.waitForOverlayToDisappear();
        const modal = this.page.locator(MatchesPageLocators.noteDialogModal).first();
        if (await modal.isVisible()) {
            const cancelBtn = modal.getByRole('button', { name: 'Cancel', exact: true });
            if (await cancelBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
                await expect(cancelBtn).toBeVisible({ timeout: 10000 });
                await cancelBtn.click({ timeout: 10000 });
            } else {
                const globalCloseBtn = this.page.locator(MatchesPageLocators.closeModalButton).first();
                if (await globalCloseBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
                    await expect(globalCloseBtn).toBeVisible({ timeout: 10000 });
                    await globalCloseBtn.click({ timeout: 10000 });
                } else {
                    await this.page.keyboard.press('Escape');
                }
            }
        }
        await expect(modal).toBeHidden({ timeout: 20000 });
    }

    async validateMatchAdded(candidateName: string) {
        await expect(
            this.page.locator(MatchesPageLocators.clientModal).getByText(candidateName).first()
        ).toBeVisible({ timeout: 60000 });
    }

    async deleteMatch() {
        // Wait for matches table to fully reload after closing the add-match modal
        await this.waitForNetworkIdle();

        const checkboxWrapper = this.page
            .locator(MatchesPageLocators.clientModal)
            .locator(MatchesPageLocators.profileCheckbox)
            .first();
        await expect(checkboxWrapper).toBeVisible({ timeout: 20000 });
        await checkboxWrapper.click({ timeout: 20000 });

        const deleteBtn = this.page.locator(MatchesPageLocators.deleteSelectedButton).first();
        await expect(deleteBtn).toBeVisible({ timeout: 20000 });
        await deleteBtn.click({ timeout: 20000 });

        const confirmBtn = this.page.locator(MatchesPageLocators.confirmDeleteButton);
        await expect(confirmBtn).toBeVisible({ timeout: 20000 });
        await confirmBtn.click({ timeout: 20000 });

        // Wait for deletion to complete before validating
        await this.waitForNetworkIdle();
    }

    async validateMatchDeleted(candidateName: string) {
        await expect(
            this.page.locator(MatchesPageLocators.clientModal).getByText(candidateName).first()
        ).not.toBeVisible({ timeout: 20000 });
    }

    async waitForOverlayToDisappear() {
        const overlay = this.page.locator(MatchesPageLocators.overlayPanel);
        await overlay.waitFor({ state: 'hidden', timeout: 30000 }).catch(() => { });
    }

    async addMatch(candidateEmail: string) {
        await this.clickOnAdminTab();
        await this.clickOnMatchesTab();
        await this.waitForOverlayToDisappear();
        await this.clickOnAddCandidateButton();
        await this.selectCandidate(candidateEmail);

        // Handle "Candidate already added to clients" dialog if it appears
        const alreadyAddedDialog = this.page.getByText('Candidate already added to clients');
        const isAlreadyAdded = await alreadyAddedDialog.isVisible({ timeout: 3000 }).catch(() => false);
        if (isAlreadyAdded) {
            const dialog = this.page.getByRole('dialog').filter({ hasText: 'Candidate already added' });
            await dialog.locator('[data-test-id="modal-dialog-close-button"]').click({ timeout: 5000 }).catch(() => { });
            if (await dialog.isVisible()) {
                await this.page.keyboard.press('Escape');
            }
            await expect(dialog).toBeHidden({ timeout: 10000 });
            await this.closeMatchModal();
            return;
        }

        await this.selectFavoriteCategory();
        await this.clickOnAddButton();
        await this.closeMatchModal();
    }

    async selectStatus(statusName: string) {
        const modal = this.page.locator(MatchesPageLocators.noteDialogModal).first();
        await expect(modal).toBeVisible({ timeout: 20000 });

        const combobox = modal
            .getByRole('combobox')
            .filter({ hasText: 'Select Status' })
            .locator('div')
            .nth(1);
        await expect(combobox).toBeVisible({ timeout: 20000 });
        await combobox.click({ timeout: 20000 });

        const input = modal.locator('input[placeholder="Select Status"]').first();
        await expect(input).toBeVisible({ timeout: 20000 });
        await input.fill(statusName, { timeout: 20000 });

        const option = modal
            .getByRole('listbox')
            .locator(MatchesPageLocators.multiselectOption)
            .filter({ hasText: statusName })
            .first();
        await expect(option).toBeVisible({ timeout: 20000 });
        await option.click({ timeout: 20000 });
    }

    async addMatchWithStatus(candidateEmail: string, statusName: string, candidateName?: string) {
        await this.clickOnAdminTab();
        await this.clickOnMatchesTab();
        await this.waitForOverlayToDisappear();
        await this.clickOnAddCandidateButton();
        await this.selectCandidate(candidateEmail, candidateName);

        // Handle "Candidate already added to clients" dialog if it appears
        const alreadyAddedDialog = this.page.getByText('Candidate already added to clients');
        const isAlreadyAdded = await alreadyAddedDialog.isVisible({ timeout: 3000 }).catch(() => false);
        if (isAlreadyAdded) {
            const dialog = this.page.getByRole('dialog').filter({ hasText: 'Candidate already added' });
            await dialog.locator('[data-test-id="modal-dialog-close-button"]').click({ timeout: 5000 }).catch(() => { });
            if (await dialog.isVisible()) {
                await this.page.keyboard.press('Escape');
            }
            await expect(dialog).toBeHidden({ timeout: 10000 });
            await this.closeMatchModal();
            return;
        }

        await this.selectStatus(statusName);
        await this.clickOnAddButton();
        await this.closeMatchModal();
    }

    async addMatchWithoutNavigation(candidateEmail: string, statusName: string, candidateName?: string) {
        await this.clickOnAdminTab().catch(() => {});
        await this.clickOnMatchesTab().catch(() => {});
        await this.waitForOverlayDialogToHide();

        await this.clickOnAddCandidateButton();
        await this.selectCandidate(candidateEmail, candidateName);

        // Handle "Candidate already added to clients" dialog if it appears
        const alreadyAddedDialog = this.page.getByText('Candidate already added to clients');
        const isAlreadyAdded = await alreadyAddedDialog.isVisible({ timeout: 3000 }).catch(() => false);
        if (isAlreadyAdded) {
            const dialog = this.page.getByRole('dialog').filter({ hasText: 'Candidate already added' });
            await dialog.locator('[data-test-id="modal-dialog-close-button"]').click({ timeout: 5000 }).catch(() => { });
            if (await dialog.isVisible()) {
                await this.page.keyboard.press('Escape');
            }
            await expect(dialog).toBeHidden({ timeout: 10000 });
            await this.closeMatchModal();
            return;
        }

        await this.selectStatus(statusName);
        await this.clickOnAddButton();
        await this.closeMatchModal();
    }

    async scheduleInterestDetails(zoomLink: string, notes: string) {
        // Click on My Candidates
        const myCandidates = this.page.locator(MatchesPageLocators.myCandidatesLink);
        await expect(myCandidates).toBeVisible({ timeout: 20000 });
        await myCandidates.click({ timeout: 20000 });

        // Click I'm Interested
        const imInterested = this.page.locator(MatchesPageLocators.imInterestedButton);
        await expect(imInterested).toBeVisible({ timeout: 20000 });
        await imInterested.click({ timeout: 20000 });

        // Fill Zoom link
        const meetingLink = this.page.locator(MatchesPageLocators.meetingLinkInput);
        await expect(meetingLink).toBeVisible({ timeout: 20000 });
        await meetingLink.fill(zoomLink, { timeout: 20000 });

        // Fill Notes text area
        const notesArea = this.page.locator(MatchesPageLocators.notesTextArea);
        await expect(notesArea).toBeVisible({ timeout: 20000 });
        await notesArea.fill(notes, { timeout: 20000 });

        // Open scheduling options
        const addBtn = this.page.locator(MatchesPageLocators.addCircleOutlineButton);
        await expect(addBtn).toBeVisible({ timeout: 20000 });
        await addBtn.click({ timeout: 20000 });

        // Click SVG icon to open calendar datepicker
        const calendar = this.page.locator(MatchesPageLocators.calendarIcon);
        await expect(calendar).toBeVisible({ timeout: 20000 });
        await calendar.click({ timeout: 20000 });

        // Select a robust dynamic future date
        const today = new Date();
        let targetDay = 28;
        let targetMonth = today.getMonth() + 1;
        let targetYear = today.getFullYear();
        if (today.getDate() >= 25) {
            targetMonth += 1;
            if (targetMonth > 12) {
                targetMonth = 1;
                targetYear += 1;
            }
            targetDay = 15;
        }
        const formattedMonth = String(targetMonth).padStart(2, '0');
        const formattedDay = String(targetDay).padStart(2, '0');
        const dateTitleSuffix = `-${formattedMonth}-${formattedDay}`;

        const dateBtn = this.page.getByTitle(dateTitleSuffix).locator('div');
        await expect(dateBtn).toBeVisible({ timeout: 20000 });
        await dateBtn.click({ timeout: 20000 });

        // Select time
        const timeInput = this.page.getByRole('textbox', { name: 'hh:mm apm' });
        await expect(timeInput).toBeVisible({ timeout: 20000 });
        await timeInput.click({ timeout: 20000 });

        const dropdown = this.page.locator(MatchesPageLocators.timePickerDropdown);
        await expect(dropdown).toBeVisible({ timeout: 20000 });

        const hourOpt = dropdown.locator(MatchesPageLocators.timePickerHours).filter({ hasText: '05' }).first();
        await expect(hourOpt).toBeVisible({ timeout: 20000 });
        await hourOpt.click({ timeout: 20000 });

        const minOpt = dropdown.locator(MatchesPageLocators.timePickerMinutes).filter({ hasText: '05' }).first();
        await expect(minOpt).toBeVisible({ timeout: 20000 });
        await minOpt.click({ timeout: 20000 });

        const ampmOption = dropdown.locator(MatchesPageLocators.timePickerAmPm).filter({ hasText: 'PM' }).first();
        if (await ampmOption.count()) {
            await ampmOption.click({ timeout: 10000 });
        }

        // Blur timepicker and modal
        const modal = this.page.locator(MatchesPageLocators.noteDialogModal).first();
        await expect(modal).toBeVisible({ timeout: 20000 });
        await modal.click({ timeout: 20000 });

        // Submit scheduling details
        const submit = this.page.locator(MatchesPageLocators.submitButton);
        await expect(submit).toBeVisible({ timeout: 20000 });
        await submit.click({ timeout: 20000 });

        // Wait for page load state after submitting
        await this.waitForNetworkIdle();
    }

    async deleteMatchFromAdminDashboard() {
        await this.clickOnAdminTab();
        await this.clickOnMatchesTab();

        const menuBtn = this.page.locator(MatchesPageLocators.moreHorizButton).first();
        await expect(menuBtn).toBeVisible({ timeout: 20000 });
        await menuBtn.click({ timeout: 20000 });

        const deleteOpt = this.page.locator(MatchesPageLocators.deleteMatchOption);
        await expect(deleteOpt).toBeVisible({ timeout: 20000 });
        await deleteOpt.click({ timeout: 20000 });

        const confirmBtn = this.page.locator(MatchesPageLocators.confirmDeleteButton);
        await expect(confirmBtn).toBeVisible({ timeout: 20000 });
        await confirmBtn.click({ timeout: 20000 });

        // Wait for reload
        await this.waitForNetworkIdle();
    }

    async deleteMatchRowLevel(candidateName?: string) {
        if (candidateName) {
            const row = this.page.locator(MatchesPageLocators.clientModalRow).filter({ hasText: candidateName });
            const menuBtn = row.locator(MatchesPageLocators.moreHorizButton);
            await expect(menuBtn).toBeVisible({ timeout: 20000 });
            await menuBtn.click({ timeout: 20000 });
        } else {
            const menuBtn = this.page.locator(MatchesPageLocators.moreHorizButton).first();
            await expect(menuBtn).toBeVisible({ timeout: 20000 });
            await menuBtn.click({ timeout: 20000 });
        }

        const deleteOpt = this.page.locator(MatchesPageLocators.deleteMatchOption);
        await expect(deleteOpt).toBeVisible({ timeout: 20000 });
        await deleteOpt.click({ timeout: 20000 });

        const confirmBtn = this.page.locator(MatchesPageLocators.confirmDeleteButton);
        await expect(confirmBtn).toBeVisible({ timeout: 20000 });
        await confirmBtn.click({ timeout: 20000 });

        // Wait for reload
        await this.waitForNetworkIdle();
    }

    async deleteBulkMatches(count: number) {
        // Wait for matches table to fully reload
        await this.waitForNetworkIdle();

        // Check the first `count` checkboxes
        for (let i = 0; i < count; i++) {
            const checkboxWrapper = this.page
                .locator(MatchesPageLocators.clientModal)
                .locator(MatchesPageLocators.profileCheckbox)
                .nth(i);
            await expect(checkboxWrapper).toBeVisible({ timeout: 20000 });
            await checkboxWrapper.click({ timeout: 20000 });
        }

        // Click Delete Selected button
        const deleteBtn = this.page.locator(MatchesPageLocators.deleteSelectedButton).first();
        await expect(deleteBtn).toBeVisible({ timeout: 20000 });
        await deleteBtn.click({ timeout: 20000 });

        // Confirm Delete
        const confirmBtn = this.page.locator(MatchesPageLocators.confirmDeleteButton);
        await expect(confirmBtn).toBeVisible({ timeout: 20000 });
        await confirmBtn.click({ timeout: 20000 });

        // Wait for deletion to complete
        await this.waitForNetworkIdle();
    }

    async addCandidateNote(noteText: string) {
        // Click Add Note button
        const addNoteBtn = this.page.getByRole('button', { name: 'Add Note' }).first();
        await expect(addNoteBtn).toBeVisible({ timeout: 20000 });
        await addNoteBtn.click({ timeout: 20000 });

        // Locate the text editor (ID starts with text-editor)
        const textEditor = this.page.locator(MatchesPageLocators.textEditor);
        await expect(textEditor).toBeVisible({ timeout: 20000 });
        await textEditor.click({ timeout: 20000 });
        await textEditor.fill(noteText, { timeout: 20000 });

        // Click Submit
        const submitBtn = this.page.getByRole('button', { name: 'Submit' });
        await expect(submitBtn).toBeVisible({ timeout: 20000 });
        await submitBtn.click({ timeout: 20000 });

        // Wait for network idle/overlay to disappear
        await this.waitForNetworkIdle();
    }

    async viewCandidateNote(expectedNoteText: string) {
        // Click View Note button
        const viewNoteBtn = this.page.getByRole('button', { name: 'View Note' }).first();
        await expect(viewNoteBtn).toBeVisible({ timeout: 20000 });
        await viewNoteBtn.click({ timeout: 20000 });

        // Click on the note text to verify it
        const noteText = this.page.getByText(expectedNoteText);
        await expect(noteText).toBeVisible({ timeout: 20000 });
        await noteText.click({ timeout: 20000 });

        // Close the note dialog
        const closeBtn = this.page.locator(MatchesPageLocators.infoDialog).getByRole('button', { name: 'Close' });
        await expect(closeBtn).toBeVisible({ timeout: 20000 });
        await closeBtn.click({ timeout: 20000 });
    }

    async deleteMatchCard(candidateName: string) {
        const card = this.page
            .locator(MatchesPageLocators.clientModal)
            .locator(MatchesPageLocators.matchesListItem)
            .filter({ hasText: candidateName })
            .first();

        const checkbox = card.locator(MatchesPageLocators.profileCheckbox).first();
        await expect(checkbox).toBeVisible({ timeout: 20000 });
        await checkbox.click({ timeout: 20000 });

        const deleteSelected = this.page.locator(MatchesPageLocators.deleteSelectedButton).first();
        await expect(deleteSelected).toBeVisible({ timeout: 20000 });
        await deleteSelected.click({ timeout: 20000 });

        const confirmBtn = this.page.locator(MatchesPageLocators.confirmDeleteButton).first();
        await expect(confirmBtn).toBeVisible({ timeout: 20000 });
        await confirmBtn.click({ timeout: 20000 });

        await this.waitForNetworkIdle();
    }

    async waitForOverlayDialogToHide() {
        await this.page.waitForTimeout(2000);
        await this.page.locator(MatchesPageLocators.overlays).waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
    }

    async isClientModalVisible(): Promise<boolean> {
        return await this.page.locator(MatchesPageLocators.clientModal).first().isVisible().catch(() => false);
    }
}
