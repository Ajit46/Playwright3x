
const fs = require('fs').promises;
const path = require('path');
const { randomUUID } = require('crypto');

async function collectFailedTestEvidence({
    page,
    scenarioName,
    testCaseId,
    errorMessage
}) {

    // Generate timestamp and scenario folder name
    const date = new Date();

    const timestamp = date.toISOString()
        .replace(/[:.]/g, '-');

    const safeName = (scenarioName || 'Unknown_Scenario')
        .replace(/[^a-zA-Z0-9_-]/g, '_');

    // Create date-based Automation Run folder
    const day = String(date.getDate()).padStart(2, '0');

    const month = date.toLocaleString('en-US', {
        month: 'short'
    }).toUpperCase();

    const year = date.getFullYear();

    const automationRun =
        `Automation_Run_${day}-${month}-${year}`;

    // Create unique evidence folder for each failed scenario
    const evidenceDir = path.join(
        process.cwd(),
        'failed-test-evidence',
        automationRun,
        `${safeName}_${timestamp}_${randomUUID()}`
    );

    await fs.mkdir(evidenceDir, {
        recursive: true
    });

    // Evidence capture status
    let screenshotCaptured = false;
    let domCaptured = false;
    let domCaptureComplete = false;

    let currentUrl = null;

    let totalFrames = 0;
    let capturedFrames = 0;
    let failedFrames = 0;

    const frameMetadata = [];
    const captureErrors = [];

    const screenshotFile = 'screenshot.png';
    const frameMetadataFile = 'frame-metadata.json';

    // Check whether browser page is available
    const pageAvailable = page && !page.isClosed();

    if (pageAvailable) {

        try {
            currentUrl = page.url();
        } catch (error) {
            captureErrors.push({
                type: 'page-url',
                error: error.message
            });
        }

        // ------------------------------------------------
        // 1. Capture screenshot independently
        // ------------------------------------------------

        try {

            await page.screenshot({
                path: path.join(
                    evidenceDir,
                    screenshotFile
                ),
                fullPage: true,
                timeout: 15000
            });

            screenshotCaptured = true;

        } catch (error) {

            captureErrors.push({
                type: 'screenshot',
                error: error.message
            });

            console.error(
                'Screenshot capture failed:',
                error.message
            );
        }

        // ------------------------------------------------
        // 2. Capture DOM of every available frame
        // ------------------------------------------------

        let frames = [];

        try {

            frames = page.frames();
            totalFrames = frames.length;

        } catch (error) {

            captureErrors.push({
                type: 'frame-list',
                error: error.message
            });
        }

        // Create frame index lookup for parent mapping
        const frameIndexMap = new Map();

        frames.forEach((frame, index) => {
            frameIndexMap.set(frame, index);
        });

        for (let i = 0; i < frames.length; i++) {

            const frame = frames[i];

            const frameInfo = {
                index: i,
                name: null,
                url: null,
                isMainFrame: false,
                parentFrameIndex: null,
                fileName: `dom-frame-${i}.html`,
                domCaptured: false,
                error: null
            };

            try {

                frameInfo.name = frame.name();
                frameInfo.url = frame.url();
                frameInfo.isMainFrame = frame === page.mainFrame();

                const parentFrame = frame.parentFrame();

                frameInfo.parentFrameIndex = parentFrame
                    ? frameIndexMap.get(parentFrame) ?? null
                    : null;

                // Capture individual frame DOM
                const html = await frame.content();

                await fs.writeFile(
                    path.join(
                        evidenceDir,
                        frameInfo.fileName
                    ),
                    html,
                    'utf8'
                );

                frameInfo.domCaptured = true;
                capturedFrames++;

                console.log(
                    `Captured frame ${i}: ${frameInfo.url}`
                );

            } catch (error) {

                frameInfo.error = error.message;
                failedFrames++;

                captureErrors.push({
                    type: 'frame-dom',
                    frameIndex: i,
                    frameName: frameInfo.name,
                    frameUrl: frameInfo.url,
                    error: error.message
                });

                console.error(
                    `Frame ${i} DOM capture failed:`,
                    error.message
                );
            }

            frameMetadata.push(frameInfo);
        }

        domCaptured = capturedFrames > 0;
        domCaptureComplete =
            totalFrames > 0 && failedFrames === 0;

    } else {

        captureErrors.push({
            type: 'page',
            error: 'Page was unavailable or already closed.'
        });
    }

    // ------------------------------------------------
    // 3. Save frame metadata independently
    // ------------------------------------------------

    const frameMetadataDetails = {
        totalFrames,
        capturedFrames,
        failedFrames,
        frames: frameMetadata
    };

    let frameMetadataCaptured = false;

    try {

        await fs.writeFile(
            path.join(evidenceDir, frameMetadataFile),
            JSON.stringify(frameMetadataDetails, null, 2),
            'utf8'
        );

        frameMetadataCaptured = true;

    } catch (error) {

        captureErrors.push({
            type: 'frame-metadata',
            error: error.message
        });

        console.error(
            'Frame metadata save failed:',
            error.message
        );
    }

    // ------------------------------------------------
    // 4. Save complete failure information
    // ------------------------------------------------

    const failureDetails = {

        testCaseId: testCaseId || 'Not Available',

        scenarioName,

        errorMessage: errorMessage || 'Scenario failed',

        currentUrl,

        timestamp: new Date().toISOString(),

        automationRun,

        evidenceSummary: {
            screenshotCaptured,
            screenshotFile,

            domCaptured,
            domCaptureComplete,

            totalFrames,
            capturedFrames,
            failedFrames,

            frameMetadataCaptured,
            frameMetadataFile
        },

        captureErrors
    };

    await fs.writeFile(
        path.join(evidenceDir, 'failure.json'),
        JSON.stringify(failureDetails, null, 2),
        'utf8'
    );

    console.log(
        `Failed test evidence saved: ${evidenceDir}`
    );

    console.log(
        `Evidence summary: Screenshot=${screenshotCaptured}, ` +
        `DOM=${capturedFrames}/${totalFrames}, ` +
        `Failed Frames=${failedFrames}`
    );

    return evidenceDir;
}

module.exports = {
    collectFailedTestEvidence
};


--



--------------

For TestPilot AI integration, inspect the tools available in your current session.

Identify whether Playwright MCP tools are available. If they are, list their exact names and explain which capabilities they provide for browser navigation, DOM snapshots, iframe inspection, screenshots and locator validation.

Do not modify any project files or interact with the Maximo application yet. Only report the available MCP capabilities.



-------




## OPTIONAL: PLAYWRIGHT MCP – LIVE BROWSER INSPECTION AND LOCATOR VALIDATION

### 1. Objective

Playwright MCP is an optional enhancement to TestPilot AI.

Its purpose is to extend evidence-based failure analysis with live browser inspection and locator validation.

The primary TestPilot AI workflow must always work independently of Playwright MCP.

MCP must never be a mandatory dependency for failure analysis.

### 2. MCP Availability Detection

Before attempting live browser inspection:

1. Check whether Playwright MCP tools are available in the current GitHub Copilot Agent session.
2. Identify the actual available MCP tool names and their capabilities.
3. Do not assume that a running MCP server means its tools are accessible to the current session.
4. Do not invent tool names or assume unsupported capabilities.
5. If Playwright MCP tools are unavailable, skip live browser inspection and continue with the saved failure evidence.
6. Clearly mention that live browser validation was not performed.

### 3. Live Browser Investigation

When Playwright MCP tools are available and the user authorizes live inspection:

1. Inspect the currently available browser page.
2. Identify the current application URL and page state.
3. Inspect the available frames and identify the relevant iframe.
4. Inspect the target element using its visible text, accessible role and DOM attributes.
5. Compare the live DOM element with the existing locator in the Page Object.
6. Investigate alternative semantic and attribute-based locator strategies.
7. Check whether the proposed locator matches the expected element.
8. Check element visibility and uniqueness where supported.
9. Record the results and supporting evidence.

### 4. Intelligent Locator Validation

For every proposed replacement locator, report:

- Existing locator.
- Recommended locator.
- Relevant iframe.
- Number of matching elements, if available.
- Element visibility, if available.
- Whether the live locator validation succeeded.
- Any validation limitations.

Use reliable Playwright locator strategies where supported:

- getByRole()
- getByLabel()
- getByText()
- getByPlaceholder()
- locator() with stable attributes

Prefer semantic and stable locators over fragile positional selectors.

Never claim that a locator is validated unless an actual live browser check was successfully performed.

### 5. MCP and Browser Session Handling

- Do not assume the MCP browser is the same browser session used by the Cucumber test execution.
- Do not assume the MCP browser has the user's Maximo authentication session.
- If authentication is required, report the limitation rather than attempting to bypass authentication.
- If the target application is not open, ask the user before navigating to it.
- Do not interfere with an active automation execution.

### 6. Safety and Change Control

- Do not submit forms or perform destructive application actions.
- Do not create, update or delete business records.
- Do not change application data.
- Do not modify Feature Files, Step Definitions or Page Objects automatically.
- Do not expose credentials, session tokens or sensitive application data.
- Keep all locator changes subject to developer review and approval.

### 7. Live Browser Validation Results

Classify the result using one of these statuses:

- VALIDATED: The proposed locator successfully identified the expected live element.
- PARTIALLY VALIDATED: The element was identified, but some validation checks were unavailable.
- NOT VALIDATED: Live validation was attempted but could not be completed.
- MCP UNAVAILABLE: Playwright MCP tools were not accessible in the current session.
- USER ACTION REQUIRED: Browser access, authentication or user authorization is required.

### 8. Reporting Requirements

Add a section named "Live Browser Validation" to the generated test-healing-report.md.

Include:

- MCP availability status.
- Tools used, if available.
- Browser inspection status.
- Current application URL, where appropriate.
- Relevant iframe identification.
- Existing locator.
- Recommended locator.
- Locator uniqueness and visibility results, if available.
- Validation status.
- Supporting evidence.
- Limitations and recommended next action.

Clearly distinguish between:

1. Evidence-based locator recommendations derived from saved screenshots and DOM files.
2. Locator validation performed against the live browser using Playwright MCP.

### 9. Fallback Behaviour

If Playwright MCP is unavailable, fails or cannot access the required browser:

- Do not stop the analysis.
- Continue inspecting failure.json.
- Inspect screenshot.png.
- Inspect all available dom-frame-*.html files.
- Inspect frame-metadata.json, if available.
- Inspect the relevant Feature File, Step Definition and Page Object.
- Generate the normal test-healing-report.md.
- Clearly state that live browser validation was unavailable.

### 10. Core Principle

Playwright MCP enhances TestPilot AI but does not replace its evidence collection or failure analysis capabilities.

The core workflow must remain fully functional without MCP.

Developer approval is mandatory before applying any recommended code changes.
