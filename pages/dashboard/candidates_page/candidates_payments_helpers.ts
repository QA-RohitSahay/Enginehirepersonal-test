import BasePage from "../../../base/base_page";
import { expect, Page } from "@playwright/test";
import { CandidatesPaymentsLocators } from "./candidates_payments_locators";

export default class CandidatesPaymentsPage extends BasePage {
    constructor(public page: Page) {
        super(page);
    }

    async navigateToCandidatesTab() {
        const candidatesTab = this.page
            .locator(CandidatesPaymentsLocators.candidatesTab)
            .getByText('badge');

        await expect(candidatesTab).toBeVisible({ timeout: 60000 });
        await candidatesTab.click({ timeout: 60000 });
    }
    async searchAndSelectCandidate(name: string) {
        const candidateSearchInput = this.page.locator(
            CandidatesPaymentsLocators.candidateSearchInput
        );

        await expect(candidateSearchInput).toBeVisible({ timeout: 10000 });
        await expect(candidateSearchInput).toBeEnabled({ timeout: 10000 });
        await candidateSearchInput.click({ timeout: 10000 });
        await candidateSearchInput.fill(name, { timeout: 10000 });

        const candidateOption = this.page.getByText(name);

        await expect(candidateOption).toBeVisible({ timeout: 10000 });
        await expect(candidateOption).toBeEnabled({ timeout: 10000 });
        await candidateOption.click({ timeout: 10000 });
    }

    async navigateToPaymentsTab() {
        const paymentsTab = this.page
            .locator(CandidatesPaymentsLocators.paymentsTab)
            .getByText('Payments');

        await expect(paymentsTab).toBeVisible({ timeout: 10000 });

        await paymentsTab.click({ timeout: 10000 });
    }

    async openAdvanceInvoiceManager() {
        const advanceInvoiceManagerButton = this.page.getByRole('button', {
            name: 'Advance Invoice Manager'
        });

        await expect(advanceInvoiceManagerButton).toBeVisible({ timeout: 10000 });

        await advanceInvoiceManagerButton.click({ timeout: 10000 });
    }

    async clickQuickInvoice() {
        const quickInvoiceButton = this.page.getByRole('button', {
            name: 'Quick Invoice'
        });

        await expect(quickInvoiceButton).toBeVisible({ timeout: 10000 });

        await quickInvoiceButton.click({ timeout: 10000 });
    }

    async clickAddCircleIcon() {
        const addCircleIcon = this.page
            .locator(CandidatesPaymentsLocators.noteDialogModal)
            .getByText('add_circle_outline');

        await expect(addCircleIcon).toBeVisible({ timeout: 10000 });

        await addCircleIcon.click({ timeout: 10000 });
    }

    async fillInvoiceRowDetails(
        index: number = 1,
        details: {
            item: string;
            rate: string;
            quantity: string;
            discountValue: string;
            discountPercent: string;
            taxPercent: string;
        }
    ) {
        const itemField = this.page.locator(CandidatesPaymentsLocators.itemInput).nth(index);

        await expect(itemField).toBeVisible({ timeout: 10000 });
        await itemField.click({ timeout: 10000 });
        await itemField.fill(details.item);

        const rateField = this.page.locator(CandidatesPaymentsLocators.rateInput).nth(index);

        await expect(rateField).toBeVisible({ timeout: 10000 });
        await rateField.click({ timeout: 10000 });

        const quantityField = this.page.locator(CandidatesPaymentsLocators.quantityInput).nth(index);

        await expect(quantityField).toBeVisible({ timeout: 10000 });
        await quantityField.click({ timeout: 10000 });
        await quantityField.fill(details.quantity);

        await rateField.click({ timeout: 10000 });
        await rateField.fill(details.rate);

        const discountValField = this.page
            .locator(CandidatesPaymentsLocators.discountValueInput)
            .nth(index);

        await expect(discountValField).toBeVisible({ timeout: 10000 });
        await discountValField.click({ timeout: 10000 });
        await discountValField.fill(details.discountValue);

        const discountPctField = this.page
            .locator(CandidatesPaymentsLocators.discountPercentInput)
            .nth(index);

        await expect(discountPctField).toBeVisible({ timeout: 10000 });
        await discountPctField.click({ timeout: 10000 });
        await discountPctField.fill(details.discountPercent);

        const taxPctField = this.page
            .locator(CandidatesPaymentsLocators.taxPercentInput)
            .nth(index);

        await expect(taxPctField).toBeVisible({ timeout: 10000 });
        await taxPctField.click({ timeout: 10000 });
        await taxPctField.fill(details.taxPercent);
    }

    async clickSubmit() {
        const submitButton = this.page.getByRole('button', {
            name: 'Submit'
        });

        await expect(submitButton).toBeVisible({ timeout: 10000 });
        await submitButton.click({ timeout: 10000 });
    }

    async closeInvoiceModal() {
        const closeButton = this.page
            .locator(CandidatesPaymentsLocators.noteDialogModal)
            .getByRole('button', { name: 'Close' });

        await expect(closeButton).toBeVisible({ timeout: 10000 });
        await closeButton.click({ timeout: 10000 });
    }

    async deleteInvoice() {
        const deleteButton = this.page
            .locator(CandidatesPaymentsLocators.deleteBtn)
            .last()
            .getByText('delete');

        await expect(deleteButton).toBeVisible({ timeout: 10000 });
        await deleteButton.click({ timeout: 10000 });
    }

    async acceptDelete() {
        const acceptButton = this.page.locator(
            CandidatesPaymentsLocators.acceptBtn
        );

        await expect(acceptButton).toBeVisible({ timeout: 10000 });
        await acceptButton.click({ timeout: 10000 });
    }

    async clickChangeInvoiceStatus(invoiceId: string) {
        const editButton = this.page
            .locator(`#undefined-${invoiceId} [data-test-id="-Status"]`)
            .getByText('edit');

        await expect(editButton).toBeVisible({ timeout: 10000 });
        await editButton.click({ timeout: 10000 });
    }

    async changeInvoiceStatus(status: string) {
        const dropdown = this.page
            .locator(CandidatesPaymentsLocators.statusDropdown)
            .first();

        await expect(dropdown).toBeVisible({ timeout: 10000 });
        await dropdown.click({ timeout: 10000 });

        const option = this.page
            .locator(CandidatesPaymentsLocators.statusOption)
            .filter({ hasText: status })
            .first();

        await expect(option).toBeVisible({ timeout: 10000 });
        await option.click({ timeout: 10000 });

        const submitButton = this.page.getByRole('button', {
            name: 'Submit'
        });

        await expect(submitButton).toBeVisible({ timeout: 10000 });
        await submitButton.click({ timeout: 10000 });
    }

    async verifyInvoiceStatus(invoiceId: string, expectedStatus: string) {
        const statusCell = this.page.locator(
            `#undefined-${invoiceId} [data-test-id="-Status"]`
        );

        await expect(statusCell).toContainText(expectedStatus);
    }
}