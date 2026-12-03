# Demo Portal — Login Requirements

| Metadata | Value |
|---|---|
| Document ID | REQ-LOGIN-001 |
| Version | 1.0 |
| Status | Practice baseline |
| Application | Demo Portal (fictional) |
| Feature | User Login |

## 1. Purpose
Define expected behaviour for a simple email-and-password login page. This is a fictional practice application for learning AI skill creation and test design.

## 2. Scope

### In scope
- Login page controls and display
- Required-field and email-format validation
- Successful and unsuccessful authentication
- Password masking and show/hide
- Remember Me
- Forgot Password navigation
- Logout and protected-page access

### Out of scope
- Registration, MFA, social login, password reset workflow details, account administration, and penetration testing.

## 3. Actors
- **Registered user:** Has an active Demo Portal account.
- **Unregistered user:** Does not have an account.
- **System:** Validates credentials and manages the authenticated session.

## 4. Synthetic practice accounts

| Account | Email | Password | Expected |
|---|---|---|---|
| Active user | `qa.user@example.test` | `DemoPass@123` | Login succeeds |
| Locked user | `locked.user@example.test` | `DemoPass@123` | Login blocked with safe message |
| Unknown user | `unknown.user@example.test` | `AnyValue123` | Login rejected |

These credentials are fictional. Never substitute real credentials or production user data.

## 5. Functional requirements

| Requirement ID | Requirement |
|---|---|
| FR-01 | The login page shall display Email, Password, Sign In, Remember Me, and Forgot Password controls. |
| FR-02 | Email and Password shall be mandatory. |
| FR-03 | Email shall be validated for a basic valid email format. |
| FR-04 | Password characters shall be masked by default. |
| FR-05 | A show/hide control shall toggle password visibility without clearing the value. |
| FR-06 | Valid credentials for an active user shall authenticate the user and navigate to the Dashboard. |
| FR-07 | Invalid email/password combinations shall be rejected with a clear, non-sensitive error message. |
| FR-08 | A locked account shall not be allowed to sign in; the message shall not disclose sensitive account details. |
| FR-09 | Remember Me shall retain the login session according to the application's configured persistence policy. |
| FR-10 | Forgot Password shall navigate to the password-recovery entry page. |
| FR-11 | After successful login, Logout shall end the session and return the user to the login page. |
| FR-12 | A user who logs out shall not access a protected Dashboard page using the previous session. |

## 6. Validation and error behaviour
- Empty Email: show required-field validation.
- Empty Password: show required-field validation.
- Malformed Email: show email-format validation.
- Invalid credentials: show a generic authentication failure message.
- Locked account: show a safe account-unavailable message.
- Validation feedback should be perceivable and associated with the relevant control where practical.
- Submitting the form should not unexpectedly clear valid user input unless the design explicitly requires it.

## 7. Non-functional considerations
- **Usability:** Controls have meaningful labels and visible focus states.
- **Accessibility:** Inputs have programmatic labels; keyboard users can reach and operate all controls.
- **Security:** Password is masked by default; errors do not reveal whether an account exists; authenticated pages require a valid session.
- **Compatibility:** Basic layout and functionality should work in current supported desktop browsers. The exact browser matrix is not yet defined.

## 8. Acceptance criteria
1. All required controls are present and usable.
2. Required-field and email-format validations work.
3. Active valid credentials reach Dashboard.
4. Invalid and locked credentials are rejected safely.
5. Password visibility toggle works.
6. Forgot Password navigation works.
7. Logout invalidates the session and protected content is no longer available.

## 9. Open questions — do not invent answers
- What are the exact session timeout and Remember Me durations?
- Which browsers and mobile breakpoints are supported?
- What is the exact wording of validation and error messages?
- What are the password policy and rate-limiting / lockout thresholds?
- Is email matching case-insensitive?
- Are leading/trailing spaces trimmed from email input?

The AI skill must flag these as assumptions or questions rather than silently inventing behaviour.
