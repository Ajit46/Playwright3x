
const fs = require('fs').promises;
const path = require('path');
const { randomUUID } = require('crypto');

async function collectFailedTestEvidence({
    page,
    scenarioName,
    errorMessage
}) {

    const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-');

    const safeName = scenarioName.replace(
        /[^a-zA-Z0-9_-]/g, '_'
    );

    // Create a unique folder for each failed test
    const evidenceDir = path.join(
        process.cwd(),
        'failed-test-evidence',
        `${safeName}_${timestamp}_${randomUUID()}`
    );

    await fs.mkdir(evidenceDir, {
        recursive: true
    });

    let screenshotCaptured = false;
    let domCaptured = false;
    let currentUrl = null;

    try {
        if (page && !page.isClosed()) {

            currentUrl = page.url();

            // Capture full-page screenshot
            await page.screenshot({
                path: path.join(
                    evidenceDir,
                    'screenshot.png'
                ),
                fullPage: true,
                timeout: 15000
            });

            screenshotCaptured = true;

            // Capture current DOM
            const html = await page.content();

            await fs.writeFile(
                path.join(evidenceDir, 'dom.html'),
                html,
                'utf8'
            );

            domCaptured = true;
        }

    } catch (error) {
        console.error(
            'Evidence capture error:',
            error.message
        );
    }

    // Save failure information
    const failureDetails = {
        scenarioName,
        errorMessage,
        currentUrl,
        timestamp: new Date().toISOString(),
        screenshotCaptured,
        domCaptured
    };

    await fs.writeFile(
        path.join(evidenceDir, 'failure.json'),
        JSON.stringify(failureDetails, null, 2),
        'utf8'
    );

    console.log(
        `Failed test evidence saved: ${evidenceDir}`
    );

    return evidenceDir;
}

module.exports = {
    collectFailedTestEvidence
};
--
const {
    collectFailedTestEvidence
} = require('./FailedTestEvidenceCollector');
--



After(async function ({ pickle, result }) {

    try {

        // Collect evidence only when scenario fails
        if (result && result.status === 'FAILED') {

            console.log(
                `Failed scenario: ${pickle.name}`
            );

            await collectFailedTestEvidence({
                page: this.page,
                scenarioName: pickle.name,
                errorMessage: result.message || 'Scenario failed'
            });
        }

    } catch (error) {

        console.error(
            'Failed test evidence collection error:',
            error.message
        );

    } finally {

        // Retain existing browser cleanup
        await new Promise(resolve =>
            setTimeout(resolve, 10000)
        );

        await this.closeBrowser();
    }

});

----



const tags = pickle.tags.map(tag => tag.name);

const testCaseId = tags.find(tag =>
    /^@TC[_-]?\d+$/i.test(tag)
) || 'Not Available';

await collectFailedTestEvidence({
    page: this.page,
    scenarioName: pickle.name,
    testCaseId: testCaseId,
    errorMessage: result.message || 'Scenario failed'
});

----


const date = new Date();

const day = String(date.getDate()).padStart(2, '0');

const month = date.toLocaleString('en-US', {
    month: 'short'
}).toUpperCase();

const year = date.getFullYear();

const regressionRun = `Regression_Run_${day}-${month}-${year}`;

const evidenceDir = path.join(
    process.cwd(),
    'failed-test-evidence',
    regressionRun,
    `${safeName}_${timestamp}_${randomUUID()}`
);