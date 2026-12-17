
const BasePage = require("./BasePage");
const { expect } = require("@playwright/test");

class MDIReadingsPage extends BasePage {

    constructor(page) {
        super(page);

        // Search controls
        this.findAssetButton = this.frame.getByRole('button', {
            name: 'Find Asset',
            exact: true
        });

        this.quickSearchMenu = this.frame.getByRole('button', {
            name: 'Quick Search menu',
            exact: true
        });

        // Quick Search options
        this.searchOption = (optionName) =>
            this.frame.getByText(optionName, {
                exact: true
            });

        // Table columns
        this.tableColumn = (columnName) =>
            this.frame.getByRole('columnheader', {
                name: columnName,
                exact: true
            });
    }

    async verifySearchOptionsDisplayed(options) {

        for (const row of options) {

            const optionName = row[0];
            let optionLocator;

            switch (optionName.toLowerCase().trim()) {

                case 'find meter':
                    optionLocator = this.findAssetButton;
                    break;

                case 'quick search menu':
                    optionLocator = this.quickSearchMenu;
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

    async clickQuickSearchMenu() {
        await this.quickSearchMenu.click();
    }

    async verifyQuickSearchOption(options) {

        for (const [optionName] of options) {

            const option = this.searchOption(optionName);

            await expect(option).toBeVisible({
                timeout: 30000
            });

            console.log(`Verified Quick Search option: ${optionName}`);
        }
    }

    async verifyTableColumns(columns) {

        for (const row of columns) {

            const columnName = row[0];

            const columnLocator = this.tableColumn(columnName);

            await columnLocator.scrollIntoViewIfNeeded();

            await expect(columnLocator).toBeVisible({
                timeout: 30000
            });

            console.log(`Verified column: ${columnName}`);
        }
    }
}

module.exports = MDIReadingsPage;
