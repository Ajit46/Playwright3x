Scenario: Verify Details section for an individual ESQCR High Risk ID

    When User opens the Maximo application "ESQCR High Risk"
    And User clicks the Filter button at ESQCR High Risk codes table
    And User clicks on View Details arrow for an individual High Risk ID
    Then the following fields should be displayed in the Details section:
        | ESQCR Land Usage       |
        | ESQCR Conductor Code   |
        | ESQCR Activity Code    |
        | Data Stewards          |
        | Application to         |


//
const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

class ESQCRHighRiskCodesPage extends BasePage {

    // Click Filter button
    async clickFilterButton() {
        const filterButton = this.frame.getByRole('button', {
            name: 'Filter'
        });

        await filterButton.click();
    }

    // Click View Details arrow for the first High Risk ID
    async clickViewDetails() {
        const viewDetails = this.frame.getByRole('link', {
            name: 'View Details'
        }).first();

        await viewDetails.click();
    }

    // Verify fields displayed in Details section
    async verifyDetailsFields(fields) {

        for (const row of fields) {
            const fieldName = row[0];

            if (fieldName === 'Application to') {
                await expect(
                    this.frame.locator('#md6723283_tdet-chld')
                        .getByText('Applicable to', { exact: true })
                ).toBeVisible({ timeout: 30000 });
            } else {
                const field = this.frame.getByText(fieldName, {
                    exact: true
                });

                await expect(field.first()).toBeVisible({
                    timeout: 30000
                });
            }
        }
    }
}

module.exports = ESQCRHighRiskCodesPage;

//
const { When, Then } = require('@cucumber/cucumber');
const ESQCRHighRiskCodesPage = require('../pageObjects/ESQCRHighRiskCodesPage');

When('User clicks the Filter button at ESQCR High Risk codes table', async function () {
    const page = new ESQCRHighRiskCodesPage(this.page);
    await page.clickFilterButton();
});

When('User clicks on View Details arrow for an individual High Risk ID', async function () {
    const page = new ESQCRHighRiskCodesPage(this.page);
    await page.clickViewDetails();
});

Then('the following fields should be displayed in the Details section:', async function (dataTable) {
    const page = new ESQCRHighRiskCodesPage(this.page);
    await page.verifyDetailsFields(dataTable.raw());
});