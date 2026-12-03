# Demo Portal Login — Textual UI Reference

This is a conceptual layout reference, not a functioning application.

```text
+----------------------------------------------+
|                 Demo Portal                  |
|                                              |
|              Sign in to continue             |
|                                              |
|  Email                                       |
|  +----------------------------------------+  |
|  | name@example.test                      |  |
|  +----------------------------------------+  |
|                                              |
|  Password                                    |
|  +----------------------------------------+  |
|  | ***************                    [eye]|  |
|  +----------------------------------------+  |
|                                              |
|  [ ] Remember me       Forgot password?      |
|                                              |
|  +----------------------------------------+  |
|  |                Sign In                 |  |
|  +----------------------------------------+  |
|                                              |
|  [Inline validation / authentication error]  |
+----------------------------------------------+
```

## UI elements

| Element | Expected purpose |
|---|---|
| Email input | Accept user's email address |
| Password input | Accept password; masked by default |
| Show/hide control | Toggle password visibility without clearing the value |
| Remember Me checkbox | Request session persistence according to defined policy |
| Forgot Password link | Navigate to recovery entry page |
| Sign In button | Submit credentials |
| Validation/error area | Display relevant, safe feedback |

## Visual and interaction checks
- Controls have visible labels.
- Keyboard focus is visible.
- Tab order is logical.
- Password is masked initially.
- Show/hide does not clear the password.
- Validation feedback is perceivable.
- Do not assume exact colours, dimensions, responsive breakpoints, or wording without a design specification.
