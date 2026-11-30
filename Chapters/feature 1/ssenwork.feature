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

------------------

Scenario: Verify Select Value popups for Site, Work type and Work sub type
    When User opens the Maximo application "SSEN Work Package"
    Then Select Value popup should be displayed for the following fields:
        | Site          |
        | Work type     |
        | Work sub type |

--

const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

class SSENWorkPackagePage extends BasePage {

    constructor(page) {
        super(page);
    }

    async verifySelectValuePopups(fields) {

        const selectValueIcons = this.frame.getByRole('img', {
            name: 'Select Value',
            exact: true
        });

        for (let i = 0; i < fields.length; i++) {

            const fieldName = fields[i][0];

            // Select the lookup icon corresponding to the field
            const selectValueIcon = selectValueIcons.nth(i);

            await expect(selectValueIcon).toBeVisible({
                timeout: 30000
            });

            await selectValueIcon.click();

            // Verify Select Value popup heading
            await expect(
                this.frame.getByText('Select Value', {
                    exact: true
                })
            ).toBeVisible({
                timeout: 30000
            });

            console.log(`Verified Select Value popup for: ${fieldName}`);

            // Close the popup before checking the next field
            await this.frame.getByRole('button', {
                name: 'Cancel',
                exact: true
            }).click();
        }
    }
}

module.exports = SSENWorkPackagePage;

--

const SSENWorkPackagePage = require('../pageObjects/SSENWorkPackagePage');

Then(
    'Select Value popup should be displayed for the following fields:',
    async function (dataTable) {

        const ssenWorkPackagePage = new SSENWorkPackagePage(this.page);

        await ssenWorkPackagePage.verifySelectValuePopups(
            dataTable.raw()
        );
    }
);
