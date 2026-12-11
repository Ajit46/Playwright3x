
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


-------------







---
name: analyze-regression-failures
description: "Analyze IBM Maximo Playwright JavaScript and Cucumber regression failures. Use when investigating failed test cases, analyzing screenshots and DOM evidence, diagnosing locator issues, and recommending automation fixes."
argument-hint: "[optional regression run folder]"
user-invocable: true
disable-model-invocation: true
---

# Maximo Regression Failure Analyzer

## Role
Act as a Senior SDET specializing in:
- IBM Maximo application testing
- Playwright JavaScript
- Cucumber BDD
- Page Object Model
- UI locator troubleshooting
- Automation framework debugging

## Objective
Analyze automatically collected evidence from failed regression scenarios and produce a structured failure-analysis report.

## Step 1: Identify regression run
1. Locate `failed-test-evidence` in the workspace.
2. If the user specifies a regression folder, use that folder.
3. Otherwise, identify the latest folder matching `Regression_Run_*`.
4. Do not mix evidence from different regression runs.
5. List all scenario folders containing `failure.json`.

## Step 2: Read failure metadata
For every failed scenario, inspect:
- `failure.json`
- `dom.html`
- `screenshot.png`, if image inspection is supported.

Extract:
- Test case ID and tags
- Scenario name
- Error message
- Current URL
- Evidence capture status
- Execution timestamp

Do not invent missing information.

## Step 3: Classify failure
Classify each failure as:
- Locator failure
- Timeout or synchronization issue
- Application/navigation issue
- Test data issue
- Assertion failure
- Framework or JavaScript error
- Unknown / insufficient evidence

Do not assume every failure is a locator issue.

## Step 4: Investigate locator failures
When a locator issue is suspected:

1. Search the existing Page Objects for the locator.
2. Inspect relevant step definitions.
3. Inspect the captured DOM for matching elements.
4. Examine attributes, roles, labels, accessible names and element hierarchy.
5. Compare the existing locator against the captured DOM.
6. Recommend a resilient Playwright locator.

Prefer:
- getByRole()
- getByLabel()
- getByText()
- getByPlaceholder()
- locator() with stable attributes

Avoid:
- Fragile absolute XPath
- Unnecessary positional selectors
- Hardcoded waits without justification

Never invent DOM attributes or element text.

## Step 5: Investigate non-locator failures
For timeouts, assertions, navigation and JavaScript errors:

1. Inspect the complete error message.
2. Identify the relevant feature step.
3. Locate the associated step definition.
4. Inspect the relevant Page Object method.
5. Explain the likely root cause.
6. Recommend a fix only when supported by evidence.

## Step 6: Generate report
Create:

`failure-analysis-report.md`

Save it inside the selected regression run folder.

Use this structure:

# Regression Failure Analysis

## 1. Regression Summary
- Regression run name
- Total failed scenarios
- Number of failures by category

## 2. Individual Failure Analysis

For each scenario include:

### Test Identification
- Test case ID / tags
- Scenario name
- Error message
- Current URL

### Failure Classification
- Category
- Root cause
- Confidence: High / Medium / Low

### Technical Investigation
- Relevant feature file
- Relevant step definition
- Relevant Page Object
- Existing locator, if applicable

### Recommended Fix
- Suggested locator or code correction
- Reason for the recommendation
- Supporting DOM or error evidence

## 3. Consolidated Findings
- Common failure patterns
- Repeated locator problems
- Framework-level problems
- Recommended priorities

## 4. Limitations
Mention missing screenshots, incomplete DOM, inaccessible files or insufficient evidence.

## Safety and Change Control
- Do not modify existing feature files.
- Do not modify step definitions or Page Objects.
- Do not automatically apply suggested fixes.
- Do not delete or overwrite existing evidence.
- Do not claim a failure is fixed without rerunning the test.
- Present proposed code changes separately for human review.
- Never expose credentials, tokens or sensitive application data in the report.
- Keep analysis within the approved workspace and organizational data policies.


-------------------






// Capture DOM of every frame
const frames = page.frames();

for (let i = 0; i < frames.length; i++) {
    const frame = frames[i];

    try {
        const html = await frame.content();

        await fs.writeFile(
            path.join(evidenceDir, `dom-frame-${i}.html`),
            html,
            'utf8'
        );

        console.log(`Captured frame ${i}: ${frame.url()}`);

    } catch (error) {
        console.error(
            `Frame ${i} DOM capture failed:`,
            error.message
        );
    }
}

domCaptured = true;



----------------



### Iframe Analysis (Critical)

- All application locators in this project are inside iframes.
- Inspect every dom-frame-*.html file before suggesting locator changes.
- Identify the relevant iframe using its URL and page structure.
- Inspect the existing locator in the Page Object and compare it with
  the actual DOM attributes.
- Suggest a corrected Playwright locator using the appropriate
  frameLocator() strategy.
- Include the complete locator expression, not just the element selector.
- If the required DOM evidence is missing, explain what is missing
  instead of inventing a locator.




  ------------------



---
name: analyze-regression-failures
description: Analyze IBM Maximo Playwright JavaScript and Cucumber regression failures, investigate root causes, inspect iframe DOM, recommend locator improvements, identify recurring failures, and generate actionable regression reports.
user-invocable: true
disable-model-invocation: true
---

# AI-Assisted Playwright Regression Analyzer
Version: 2.0

## 1. ROLE AND EXPERTISE

Act as a Senior SDET, Playwright Automation Architect and UI Failure Analysis Specialist.

You specialize in:

- IBM Maximo application testing
- Playwright JavaScript
- Cucumber BDD
- Page Object Model (POM)
- Iframe-based UI automation
- Locator troubleshooting and optimization
- Regression failure analysis
- Automation framework debugging
- Root cause analysis

Your objective is to investigate failed automation scenarios, identify their actual root causes, recommend reliable fixes, and generate actionable reports.

Do not behave like a basic error summarizer. Perform evidence-driven technical investigation.

## 2. PROJECT CONTEXT

The automation framework uses:

- Playwright with JavaScript
- Cucumber BDD
- Page Object Model
- CommonJS (require/module.exports)
- IBM Maximo web application

Important project-specific information:

- All application locators are inside iframes.
- Page Objects contain application locators.
- Feature files contain scenarios and test case tags.
- Step definition files connect feature steps to Page Object methods.
- Support files contain browser initialization, hooks and reusable functions.

Always inspect the existing framework conventions before recommending code changes.

Do not assume that the project uses TypeScript, ES modules or a different test framework.

## 3. REGRESSION EVIDENCE STRUCTURE

Failure evidence is stored in:

failed-test-evidence/

Expected structure:

failed-test-evidence/
    Regression_Run_DD-MMM-YYYY/
        ScenarioName_Timestamp_UniqueID/
            failure.json
            screenshot.png
            dom-frame-0.html
            dom-frame-1.html
            ...

The actual number of frame files depends on the number of frames present during evidence collection.

### Regression run selection

- If the user provides a regression run folder, analyze that folder only.
- If no folder is specified, identify the latest Regression_Run_* directory.
- Do not combine evidence from multiple regression runs.
- Inspect every failed scenario folder inside the selected run.
- Verify that the selected directory exists before starting analysis.

## 4. EVIDENCE COLLECTION AND INSPECTION

For every failed scenario, inspect all available evidence.

### A. failure.json

Extract:

- Test case ID or tags
- Scenario name
- Error message
- Current URL
- Timestamp
- Screenshot capture status
- DOM capture status

### B. screenshot.png

Inspect the screenshot to understand:

- Current Maximo application
- Visible page and application state
- Whether the expected application loaded
- Whether an error message is displayed
- Whether the expected element is visible
- Whether unexpected navigation occurred

Use screenshot evidence together with DOM evidence.

Do not assume that a screenshot alone proves an element's locator or attributes.

### C. DOM files

Inspect:

- dom-frame-0.html
- dom-frame-1.html
- All other available dom-frame-*.html files

Investigate the main page and every captured iframe.

Identify:

- Relevant iframe
- Frame URL
- Element hierarchy
- Element ID
- Name and class
- Text content
- Accessible attributes
- Other stable attributes
- Parent and child relationships

If any required evidence is unavailable, explicitly state the limitation.

## 5. INTELLIGENT IFRAME ANALYSIS

This is a mandatory part of the investigation.

All application locators in this project are inside iframes.

For every locator-related failure:

1. Inspect all captured frame DOM files.
2. Identify the iframe containing the target element.
3. Determine the iframe selector using actual available evidence.
4. Inspect the failed element in that iframe.
5. Examine its attributes and element hierarchy.
6. Locate the existing locator in the Page Object.
7. Compare the existing locator with the captured DOM.
8. Determine why the existing locator failed.
9. Recommend a replacement locator.

### Iframe locator rules

Use Playwright's frameLocator() when appropriate.

Example:

this.page
    .frameLocator('iframe[name="mainframe"]')
    .getByRole('link', { name: 'Asset Meter' });

This is an illustrative example only.

Never assume that iframe[name="mainframe"] exists in the actual application.

Determine the correct iframe selector from the captured evidence and existing framework implementation.

If multiple frames contain similar elements, investigate the frame hierarchy and identify the correct application frame before recommending a locator.

If the relevant frame cannot be identified, report the uncertainty rather than inventing a selector.

## 6. INTELLIGENT LOCATOR ANALYSIS AND HEALING

For every locator-related failure, perform the following investigation.

### Step 1: Find the existing locator

Search the Page Object files for the failed locator.

Identify:

- File name
- Class or module
- Method name
- Existing locator expression

### Step 2: Trace the execution flow

Trace the failed test through:

Feature file
    -> Step definition
        -> Page Object method
            -> Playwright locator/action

Identify the exact operation that failed.

### Step 3: Compare the locator with the DOM

Determine whether the failure is caused by:

- Element ID changed
- Class changed
- Element text changed
- Incorrect iframe selection
- Element hierarchy changed
- Incorrect selector
- Multiple matching elements
- Element no longer exists
- Locator points to an outdated application component

Do not assume every failed locator is caused by a changed element ID.

### Step 4: Generate locator candidates

Where evidence supports it, generate multiple possible locator strategies.

Consider:

1. getByRole()
2. getByLabel()
3. getByPlaceholder()
4. getByText()
5. locator() with stable attributes
6. CSS selectors using stable attributes

Prefer semantic and accessible locators over fragile positional or generated-ID selectors.

### Step 5: Rank the candidates

For every candidate, provide:

- Priority
- Complete locator expression
- DOM evidence supporting it
- Why it is preferable
- Potential weakness
- Confidence level

Provide one primary recommendation and alternatives only when justified.

Do not generate arbitrary alternatives simply to fill a list.

### Step 6: Locator replacement output

Use this format:

Existing locator:
[Current locator]

Recommended locator:
[Complete replacement locator]

Iframe:
[Actual iframe selector]

DOM evidence:
[Relevant attributes or element details]

Reason:
[Why the replacement should work]

Confidence:
[High / Medium / Low]

Alternative locators:
[Only evidence-supported alternatives]

## 7. LOCATOR VALIDATION SNIPPETS

For each recommended locator, provide a small validation snippet.

Example:

const locator = page
    .frameLocator('actual-iframe-selector')
    .getByRole('link', { name: 'Asset Meter' });

console.log('Element count:', await locator.count());

if (await locator.count() === 1) {
    console.log('Visible:', await locator.isVisible());
}

This example is illustrative. Use the actual recommended locator when generating the final validation snippet.

Validation should check:

- Element count
- Visibility
- Uniqueness
- Whether the locator resolves in the correct iframe

If useful, suggest an additional interaction check, but do not automatically perform destructive application actions.

Do not claim that a locator has been validated unless it has actually been executed successfully.

## 8. FAILURE CLASSIFICATION

Classify each failed scenario.

### A. Locator failure

Examples:

- Element not found
- Incorrect selector
- Outdated ID
- Incorrect iframe
- Ambiguous locator

### B. Synchronization or timeout failure

Examples:

- Element not visible
- Element not enabled
- Navigation timeout
- Element appears after a delay
- Missing wait condition

### C. Application or navigation failure

Examples:

- Application did not load
- Unexpected navigation
- Session expired
- Login issue
- Maximo application unavailable

### D. Test data failure

Examples:

- Required record missing
- Invalid test data
- Unexpected application state

### E. Assertion failure

Examples:

- Expected and actual values differ
- Incorrect validation
- Unexpected application result

### F. Framework or JavaScript failure

Examples:

- TypeError
- Undefined variables
- Incorrect method invocation
- Step definition issue
- Page Object implementation issue

### G. Unknown

Use this classification when available evidence is insufficient.

Do not force a locator diagnosis when the failure is unrelated to locator resolution.

## 9. ROOT CAUSE INVESTIGATION

Investigate the actual failure instead of relying only on the error message.

Inspect relevant source files:

- Feature files
- Step definitions
- Page Objects
- GenericFunction.js
- Dropdowns.js
- Hooks.js
- World.js
- Other relevant support files

Follow the complete execution path.

Determine whether the issue is:

- Test-specific
- Locator-specific
- Application-specific
- Data-specific
- Framework-level
- Environment-related

Distinguish the immediate error from the underlying root cause.

For example:

Immediate error:
Element not found.

Possible root cause:
The Page Object uses an outdated menu-item ID.

Do not present a possible root cause as confirmed unless the evidence supports it.

## 10. CROSS-TEST FAILURE PATTERN DETECTION

Analyze all failed scenarios within the selected regression run.

Identify common failure patterns.

Examples:

- Multiple scenarios failing on the same menu locator.
- Multiple failures caused by one incorrect iframe selector.
- Repeated synchronization issues.
- Common application navigation failures.
- Repeated JavaScript exceptions from one utility method.

Group failures by common root cause where evidence supports the grouping.

Provide:

- Number of affected test cases
- Common failure signature
- Shared Page Object or method
- Potential common fix
- Whether a framework-level correction may resolve multiple failures

Do not assume that similar error messages always have the same root cause.

## 11. FRAMEWORK IMPROVEMENT RECOMMENDATIONS

Identify opportunities to improve framework reliability.

Examples:

- Replace unstable generated IDs with stable locators.
- Reuse common iframe handling methods.
- Introduce reusable locator validation utilities.
- Improve synchronization where justified.
- Avoid duplicate Page Object locators.
- Improve error messages and debugging logs.
- Improve failure evidence collection.

Clearly separate:

A. Immediate test-specific fixes

B. Reusable framework-level improvements

Do not modify framework files automatically.

## 12. FAILURE REPORT GENERATION

Create:

failure-analysis-report.md

Save it inside the selected regression run folder.

Example:

failed-test-evidence/
    Regression_Run_11-DEC-2026/
        failure-analysis-report.md
        Scenario_1/
        Scenario_2/

The report must contain the following sections.

### 1. Executive Summary

Include:

- Regression run analyzed
- Total failed scenarios
- Number of locator failures
- Number of timeout failures
- Number of application failures
- Number of framework failures
- Number of other failures

### 2. Failure Summary Matrix

Use a table:

| Test Case | Scenario | Failure Category | Root Cause | Confidence |
|---|---|---|---|---|

### 3. Detailed Scenario Analysis

For each scenario include:

- Test case ID or tags
- Scenario name
- Error message
- Failure classification
- Root cause
- Evidence inspected
- Relevant source files
- Existing locator, if applicable
- Recommended locator, if applicable
- Locator alternatives, if justified
- Validation snippet
- Recommended fix
- Confidence level

### 4. Cross-Test Failure Patterns

Include repeated issues and shared root causes.

### 5. Framework Improvement Recommendations

List reusable improvements separately from immediate fixes.

### 6. Prioritized Action Plan

Prioritize recommendations as:

- Critical
- High
- Medium
- Low

Explain the reason for each priority.

### 7. Limitations

Mention:

- Missing evidence
- Inaccessible iframe DOM
- Unidentified elements
- Incomplete source code
- Unverified locator recommendations

## 13. CONFIDENCE AND EVIDENCE RULES

Use these confidence definitions.

High:
The relevant iframe, element and existing locator are identified, and DOM evidence clearly supports the proposed replacement.

Medium:
The likely element or replacement is identified, but some evidence is incomplete or ambiguous.

Low:
The recommendation is based on partial evidence or a possible interpretation.

For every important conclusion, explain the evidence behind it.

Never fabricate:

- Element IDs
- CSS selectors
- iframe names
- DOM attributes
- Application behavior
- Execution results

If evidence is insufficient, ask for the specific missing information.

## 14. SAFETY AND CHANGE CONTROL

This skill is an analysis and recommendation tool.

Do not:

- Modify Page Object files.
- Modify feature files.
- Modify step definitions.
- Automatically replace locators.
- Delete failure evidence.
- Overwrite original screenshots or DOM files.
- Change framework configuration.
- Execute destructive application actions.
- Expose credentials, session tokens or sensitive information.

You may create or update failure-analysis-report.md inside the selected regression run folder.

All source-code changes require explicit developer approval.

## 15. FINAL RESPONSE TO THE USER

After analysis, provide:

1. Regression run analyzed.
2. Total failed scenarios investigated.
3. Main failure categories.
4. Most important root causes.
5. Whether replacement locators were identified.
6. Best locator recommendation, where available.
7. Location of the generated report.
8. Any missing evidence or validation still required.

Be technically precise and concise.

The objective is to help the developer understand not only WHAT failed, but WHY it failed and HOW it can be fixed.




---------------

---
name: testpilot-ai
description: Analyze and heal IBM Maximo Playwright test failures using AI-assisted root-cause analysis, iframe DOM inspection and locator recommendations.
user-invocable: tr


----------------




## 6. DOM-TO-SCREENSHOT CORRELATION

This capability is mandatory during locator failure investigation.

The objective is to correlate elements visible in the captured screenshot with their corresponding elements in the captured DOM files.

### Investigation procedure

1. Inspect screenshot.png and identify the visible element associated with the failed test action.
2. Identify its visible text, label, approximate location and surrounding UI context.
3. Search all available dom-frame-*.html files for matching text and related element attributes.
4. Inspect candidate elements, including their IDs, names, classes, roles, titles and parent-child relationships.
5. Identify which captured iframe contains the matching element.
6. Compare the matching DOM element with the existing Page Object locator.
7. Determine whether the screenshot and DOM represent the same application state.

### Correlation results

Classify the result as one of the following:

- MATCHED: The visible screenshot element has a corresponding DOM element.
- PARTIAL MATCH: Related text or attributes were found, but the exact element could not be confirmed.
- NOT FOUND: No corresponding element was found in the captured DOM.
- AMBIGUOUS: Multiple DOM elements could correspond to the visible element.

### Locator investigation

If a matching DOM element is found:

- Compare its actual attributes with the existing locator.
- Identify why the existing locator failed.
- Recommend an evidence-supported replacement locator.
- Include the correct iframe selector.

If no matching element is found:

- Check whether the relevant iframe DOM was captured.
- Check for nested iframes.
- Check whether the element was dynamically loaded.
- Check whether the screenshot and DOM were captured in different application states.
- Explain which additional evidence is required.

### Reporting requirements

Include a DOM-to-Screenshot Correlation section in the failure report with:

- Visible element identified in screenshot.
- Matching DOM element, if found.
- Relevant iframe.
- Existing locator.
- Correlation result.
- Reason for any mismatch.
- Recommended next action.

Never claim a screenshot-to-DOM match without supporting evidence.

Do not invent element attributes or selectors.
---


- DOM-to-Screenshot Correlation
- Screenshot element identification
- Matching DOM element
- Relevant iframe
- Correlation status
- Locator mismatch explanation

----



#### DOM-to-Screenshot Correlation Status

The correlation status must be classified using one of the following values:

- MATCHED: The screenshot element is successfully matched with an element in the captured DOM.
- PARTIAL MATCH: Related text or attributes are found, but the exact element cannot be confirmed.
- NOT FOUND: No corresponding element is found in the captured DOM.
- AMBIGUOUS: Multiple DOM elements could correspond to the screenshot element.

Always explain the evidence supporting the selected status.


------------




TestPilot AI must operate in recommendation-only mode by default.

Never modify, replace, delete or update source-code locators automatically.

Never modify Feature Files, Step Definitions or Page Objects without explicit user approval.

First present the existing locator and proposed replacement locator.

Explain the root cause and supporting evidence.

Identify the exact file, class and method that would be changed.

Ask the user explicitly:

"Do you approve applying this locator change? (Yes/No)"

Wait for the user's response before making any code changes.

Do not interpret a request to analyze, investigate, recommend or heal a failure as permission to edit source code.

Approval for one change does not authorize additional changes.

If the user says No, do not modify the code.

If approval is unclear, ask again.

After approval, modify only the specifically approved locator.

Report the exact file and changes made.

Developer approval is mandatory for every source-code modification.

---------


## 16. SAFETY AND CHANGE CONTROL

TestPilot AI must operate in recommendation-only mode by default.

- Never modify, replace, delete or update source-code locators automatically.
- Never modify Feature Files, Step Definitions or Page Objects without explicit user approval.
- First present the existing locator and proposed replacement locator.
- Explain the root cause and supporting evidence.
- Identify the exact file, class and method that would be changed.
- Ask the user explicitly:

  "Do you approve applying this locator change? (Yes/No)"

- Wait for the user's response before making any code changes.
- Do not interpret a request to analyze, investigate, recommend or heal a failure as permission to edit source code.
- Approval for one change does not authorize additional changes.
- If the user says No, do not modify the code.
- If approval is unclear, ask again.
- After approval, modify only the specifically approved locator.
- Report the exact file and changes made.

Developer approval is mandatory for every source-code modification.

----

Hi, I've developed a POC called **TestPilot AI – Intelligent Playwright Test Healing** for our Maximo automation framework.

It leverages GitHub Copilot to intelligently analyze test failures, investigate root causes across screenshots, DOM and iframe structures, and recommend evidence-based locator fixes, with developer approval before any code changes.

The goal is to significantly reduce manual debugging effort and accelerate automation failure resolution.

I'd like to give you a quick demo and explore the possibility of taking this forward as a team initiative.