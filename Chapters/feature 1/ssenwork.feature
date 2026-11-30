Scenario: Verify tabs displayed in SSEN Work Package application
    When User opens the Maximo application "SSEN Work Package"
    Then the following tabs should be displayed on the SSEN Work Package page:
        | Filter                    |
        | WOs on Map                 |
        | Substations/Switches on Map |

-----------------
const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

class SSENWorkPackagePage extends BasePage {

    constructor(page) {
        super(page);
    }

    async verifyTabsDisplayed(tabs) {

        for (const row of tabs) {

            const tabName = row[0];

            const tab = this.frame.getByRole('tab', {
                name: tabName,
                exact: true
            });

            await expect(tab).toBeVisible({
                timeout: 30000
            });

            console.log(`Verified tab: ${tabName}`);
        }
    }
}

module.exports = SSENWorkPackagePage;

-----------
const SSENWorkPackagePage = require('../pageObjects/SSENWorkPackagePage');

Then(
    'the following tabs should be displayed on the SSEN Work Package page:',
    async function (dataTable) {

        const ssenWorkPackagePage = new SSENWorkPackagePage(this.page);

        await ssenWorkPackagePage.verifyTabsDisplayed(dataTable.raw());
    }
);