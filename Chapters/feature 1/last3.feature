
Scenario: Verify fields and buttons on WOs on Map tab
    When User opens the Maximo application "SSEN Work Package"
    When User clicks on the "WOs on Map" tab
    Then the following fields should be displayed on the WOs on Map page:
        | NRN                         |
        | Site                        |
        | Work Order Limit             |
        | Buffer N/S (metres)          |
        | Buffer E/W (metres)          |
        | Start Inspection Sequence    |
        | End Inspection Sequence      |
        | Nr of WO's                   |
        | Buffer North (Metres)        |
        | Buffer East (Metres)         |
        | Start Work Order             |
        | End Work Order               |
        | Inspection Direction         |
        | Buffer South (Metres)        |
        | Buffer West (Metres)         |
    And the following buttons should be displayed:
        | Update Filter |
        | Clear Filter  |


------------

const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

class SSENWorkPackagePage extends BasePage {

    constructor(page) {
        super(page);
    }

    // Click WOs on Map tab
    async clickWOsOnMapTab() {
        await this.frame.getByRole('tab', {
            name: 'WOs on Map'
        }).click();
    }

    // Verify fields displayed on WOs on Map tab
    async verifyWOsOnMapFields(fields) {

        for (const row of fields) {

            const fieldName = row[0];

            await expect(
                this.frame.getByText(fieldName, {
                    exact: true
                })
            ).toBeVisible({ timeout: 30000 });

            console.log(`Verified field: ${fieldName}`);
        }
    }

    // Verify buttons displayed on WOs on Map tab
    async verifyWOsOnMapButtons(buttons) {

        for (const row of buttons) {

            const buttonName = row[0];

            await expect(
                this.frame.getByRole('button', {
                    name: buttonName,
                    exact: true
                })
            ).toBeVisible({ timeout: 30000 });

            console.log(`Verified button: ${buttonName}`);
        }
    }
}

module.exports = SSENWorkPackagePage;

----\

const SSENWorkPackagePage = require('../pageObjects/SSENWorkPackagePage');

When(
    'User clicks on the {string} tab',
    async function (tabName) {

        const ssenWorkPackagePage =
            new SSENWorkPackagePage(this.page);

        if (tabName === 'WOs on Map') {
            await ssenWorkPackagePage.clickWOsOnMapTab();
        }
    }
);

Then(
    'the following fields should be displayed on the WOs on Map page:',
    async function (dataTable) {

        const ssenWorkPackagePage =
            new SSENWorkPackagePage(this.page);

        await ssenWorkPackagePage.verifyWOsOnMapFields(
            dataTable.raw()
        );
    }
);

Then(
    'the following buttons should be displayed:',
    async function (dataTable) {

        const ssenWorkPackagePage =
            new SSENWorkPackagePage(this.page);

        await ssenWorkPackagePage.verifyWOsOnMapButtons(
            dataTable.raw()
        );
    }
);
