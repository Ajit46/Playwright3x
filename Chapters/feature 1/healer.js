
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

---



---
name: analyze-regression-failures
description: Analyze failed IBM Maximo Playwright Cucumber regression tests using captured evidence and recommend locator fixes.
argument-hint: [optional regression run folder]
agent: agent
---

# Role
Act as a Senior SDET specializing in Playwright JavaScript, Cucumber BDD, and IBM Maximo.

# Objective
Analyze failed test scenarios from the project's automatically collected regression evidence.

# Instructions

1. Locate the `failed-test-evidence` folder in the workspace.
2. If a regression run folder is provided as an argument, analyze that folder.
3. Otherwise, identify the latest `Regression_Run_*` folder.
4. Find every `failure.json` file inside that run.
5. For each failed scenario, inspect:
   - `failure.json`
   - `dom.html`
   - `screenshot.png`, if image inspection is supported.
6. Read the relevant existing Page Objects, step definitions, and feature files to understand the failed test.
7. Identify the likely root cause. Classify it as one of:
   - Locator failure
   - Timeout or synchronization issue
   - Application or navigation issue
   - Test data issue
   - Assertion failure
   - Framework or JavaScript error
   - Unknown / insufficient evidence

# Locator Analysis

If a locator failure is identified:

- Inspect the current locator in the Page Object.
- Search the captured DOM for matching elements.
- Check attributes, accessible names, labels, roles, and element hierarchy.
- Recommend a locator based on the available evidence.
- Prefer resilient Playwright locators such as getByRole, getByLabel, getByText, and appropriate CSS selectors.
- Avoid recommending XPath or positional selectors unless justified.
- Never invent DOM attributes or element text.

# Output

Prepare a structured Markdown report named:

`failure-analysis-report.md`

Include:

## 1. Regression Summary
- Regression run name
- Total failed scenarios analyzed
- Failure categories and counts

## 2. Individual Failure Analysis

For each failure include:
- Test case ID / tags
- Scenario name
- Error message
- Failure category
- Root cause analysis
- Relevant Page Object and step definition
- Existing locator, if applicable
- Recommended locator or code change
- Evidence supporting the recommendation
- Confidence: High / Medium / Low

## 3. Recommended Actions
List fixes in priority order.

## 4. Limitations
Mention any evidence that was unavailable or insufficient.

# Safety Rules

- Do not modify existing feature files, step definitions, or Page Objects.
- Do not automatically apply locator fixes.
- Do not claim a locator is incorrect without inspecting the available evidence.
- Do not assume every failure is a locator issue.
- Do not invent test case IDs, DOM properties, or error details.
- If evidence is insufficient, clearly state what additional information is needed.
- Keep all analysis within the current workspace.
