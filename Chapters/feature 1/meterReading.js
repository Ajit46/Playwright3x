
Scenario: Verify search options in MDI Readings SSEN application

    When User opens the Maximo application "MDI Readings (SSEN)"
    Then the following search options should be displayed:
        | Find meter         |
        | Quick Search Menu  |



-------------


const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

class MDIReadingsPage extends BasePage {

    constructor(page) {
        super(page);
    }

    async verifySearchOptionsDisplayed(options) {

        for (const row of options) {

            const optionName = row[0];
            let optionLocator;

            switch (optionName.toLowerCase().trim()) {

                case 'find meter':
                    optionLocator = this.frame.getByRole('button', {
                        name: 'Find Asset',
                        exact: true
                    });
                    break;

                case 'quick search menu':
                    optionLocator = this.frame.getByRole('button', {
                        name: 'Quick Search menu',
                        exact: true
                    });
                    break;

                default:
                    throw new Error(
                        `Unknown search option: ${optionName}`
                    );
            }

            await expect(optionLocator).toBeVisible({
                timeout: 30000
            });

            console.log(`Verified search option: ${optionName}`);
        }
    }
}

module.exports = MDIReadingsPage;


----------


const MDIReadingsPage = require('../pageObjects/MDIReadingsPage');

Then(
    'the following search options should be displayed:',
    async function (dataTable) {

        const mdiReadingsPage = new MDIReadingsPage(this.page);

        await mdiReadingsPage.verifySearchOptionsDisplayed(
            dataTable.raw()
        );
    }
);
