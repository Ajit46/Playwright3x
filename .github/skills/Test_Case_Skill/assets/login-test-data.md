# Synthetic Login Test Data

> All values below are fictional placeholders for practice. Do not use real credentials.

| Data ID | Email | Password | Account State | Purpose | Expected Outcome |
|---|---|---|---|---|---|
| TD-01 | `qa.user@example.test` | `DemoPass@123` | Active | Valid login | Dashboard |
| TD-02 | `qa.user@example.test` | *(blank)* | Active | Missing password | Required validation |
| TD-03 | *(blank)* | `DemoPass@123` | Active | Missing email | Required validation |
| TD-04 | `not-an-email` | `DemoPass@123` | Active | Malformed email | Format validation |
| TD-05 | `qa.user@example.test` | `WrongPass@123` | Active | Incorrect password | Generic authentication error |
| TD-06 | `unknown.user@example.test` | `AnyValue123` | Unknown | Unknown account | Generic authentication error |
| TD-07 | `locked.user@example.test` | `DemoPass@123` | Locked | Locked account | Safe account-unavailable message |

## Additional exploratory input ideas
- Email with leading/trailing spaces — expected trimming behaviour is an open question.
- Email with uppercase letters — case-handling behaviour is an open question.
- Very long email and password values — maximum lengths are unspecified.
- Special characters in password — confirm allowed character policy.
