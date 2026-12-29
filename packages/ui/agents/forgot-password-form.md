# Forgot password form

Asks where to send a code for a new password.

```contract
use { ForgotPasswordForm } from "@lightspeed/ui"

state said = ""
action send(email: string):
  said = "Sent"
view:
  ForgotPasswordForm(submit=send)
```

- Give the same answer whether or not the account exists, so that nobody can test for one.

```text
ForgotPasswordForm(submit: action(string), title: string = "Forgot password?", description: string = "Enter your email to reset your password", busy: bool = false, error: string = "", testId: string = "forgot", style: sizing?)
```
