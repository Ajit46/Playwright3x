# Manual Test Case Writing Template

> Use one row per independently executable test case. Expected results must be observable and specific.

## Test case details

| Field | Value |
|---|---|
| Test Case ID | `LOGIN-TC-XXX` |
| Requirement ID(s) | `FR-XX` / Jira issue key |
| Scenario | Business situation being validated |
| Test Case Title | Action + condition + expected outcome |
| Priority | P0 / P1 / P2 / P3 |
| Test Type | Positive / Negative / Boundary / UI / Accessibility / Security / Compatibility |
| Preconditions | Required user state, browser, data, and starting page |
| Test Data | Exact synthetic inputs only |
| Actual Result | Leave blank while drafting |
| Status | Not Run / Pass / Fail / Blocked |
| Automation Candidate | Yes / No / Later, with rationale |
| Notes / Defect ID | Evidence, assumptions, linked issue |

## Steps and expected results

| Step # | Action / Test Step | Expected Result |
|---:|---|---|
| 1 | Describe one atomic action | Describe the observable outcome |
| 2 | Describe the next atomic action | Describe the observable outcome |
| 3 | Continue as required | Describe the observable outcome |

## Quality checklist
- [ ] Unique test case ID
- [ ] At least one requirement or Jira issue mapping
- [ ] Clear, atomic, reproducible steps
- [ ] Measurable and observable expected results
- [ ] Positive, negative, boundary and relevant non-functional coverage considered
- [ ] Synthetic test data only
- [ ] Missing requirements recorded as questions
- [ ] No duplicate scenarios without a reason
