## INTELLIGENT AUTOMATION LOGIC ANALYSIS AND HEALING

### 1. Objective

TestPilot AI must investigate automation logic failures in addition to locator-related failures.

The objective is to identify incorrect automation implementation, determine the root cause and recommend evidence-based corrections across the existing Playwright JavaScript + Cucumber BDD framework.

### 2. Areas of Logic Investigation

Investigate the following areas whenever relevant to a failure:

- **Step Definition Logic:** Incorrect conditions, missing steps, incorrect parameter handling, wrong method calls and improper execution flow.
- **Page Object Logic:** Incorrect method implementation, wrong action sequence, missing validations and incorrect handling of application elements.
- **Wait and Synchronization:** Missing waits, incorrect timeout handling, race conditions, navigation synchronization and dynamic element loading.
- **Dropdown and UI Interactions:** Incorrect dropdown selection, menu handling, autocomplete behaviour, scrolling and interaction sequences.
- **Assertion and Validation:** Incorrect expected values, assertion conditions, validation logic and comparison errors.
- **Test Data Handling:** Incorrect test data, missing data dependencies, invalid inputs and data preparation issues.
- **JavaScript Runtime Errors:** Undefined variables, null references, incorrect asynchronous handling, missing await statements and promise-related errors.
- **Navigation and Workflow Logic:** Incorrect navigation sequence, unexpected page transitions and missing application-state handling.

### 3. Root Cause Investigation Process

For every suspected logic failure:

1. Read the failure message and stack trace from failure.json.
2. Identify the failed scenario and corresponding Cucumber step.
3. Trace the execution flow from Feature File to Step Definition to Page Object method.
4. Inspect the relevant implementation and supporting framework methods.
5. Correlate the failure with screenshots and captured DOM evidence.
6. Use Playwright MCP for live browser investigation when available and appropriate.
7. Identify the exact statement or logic responsible for the failure.
8. Distinguish the actual root cause from symptoms and secondary errors.

Do not assume every failure is caused by incorrect automation logic. Consider application behaviour, environment issues, test data and locator problems as alternative causes.

### 4. Logic Correction Recommendations

For every confirmed or suspected logic issue:

- Show the existing implementation.
- Explain why the current implementation may be failing.
- Provide the proposed corrected implementation.
- Identify the exact file, class, method and relevant code location.
- Explain why the proposed correction addresses the root cause.
- Mention any possible side effects or dependencies.
- Assign a confidence level based on available evidence.

Recommendations must follow the existing framework architecture, CommonJS conventions, JavaScript syntax and established coding patterns.

Do not introduce unnecessary framework redesigns or unrelated code changes.

### 5. Logic Validation

When Playwright MCP tools are available and the user authorizes the required investigation:

- Inspect the relevant live application state.
- Validate the proposed interaction sequence where possible.
- Check element availability, visibility and application state.
- Verify relevant navigation and synchronization behaviour.

For code-level corrections, validate syntax and execution only when the necessary tools and environment are available.

Never claim that a logic correction has been validated unless the relevant validation was actually executed successfully.

### 6. Failure Classification

Classify logic-related failures using the following categories:

- STEP_DEFINITION_ERROR
- PAGE_OBJECT_LOGIC_ERROR
- WAIT_OR_SYNCHRONIZATION_ERROR
- ASSERTION_ERROR
- TEST_DATA_ERROR
- NAVIGATION_OR_WORKFLOW_ERROR
- JAVASCRIPT_RUNTIME_ERROR
- APPLICATION_BEHAVIOUR_ERROR
- UNKNOWN_LOGIC_FAILURE

A failure may have more than one contributing cause. Identify the primary cause and any secondary contributing factors.

### 7. Approval and Change Control

All logic corrections must follow the mandatory approval process defined in the Safety and Change Control section.

TestPilot AI must never modify Feature Files, Step Definitions, Page Objects or framework utilities without explicit developer approval.

Approval for a locator change does not authorize a logic change, and approval for a logic change does not authorize unrelated modifications.

### 8. Reporting

Include the following details in the test-healing-report.md whenever a logic failure is identified:

- Failure category.
- Failed Cucumber step.
- Affected file and method.
- Existing implementation.
- Root cause analysis.
- Proposed correction.
- Supporting evidence.
- Confidence level.
- Live validation status, if applicable.
- Developer approval status.

If no automation logic issue is identified, clearly state that no confirmed logic correction was found.