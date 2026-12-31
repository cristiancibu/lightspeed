# Reset password form

A new password and the code from the email.

```contract
use { ResetPasswordForm } from "@lightspeed/ui"

state said = ""
state busy = false
task answer when busy
  after(1800, answered)
action send(password: string, code: string):
  busy = true
action answered:
  busy = false
  said = "Sent"
view:
  ResetPasswordForm(submit=send, busy=busy)
```

```text
ResetPasswordForm(submit: action(string, string), title: string = "Reset password", description: string = "Enter the code sent to your email and set a new password", least: number = 8, busy: bool = false, error: string = "", testId: string = "reset", style: sizing?)
```
