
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