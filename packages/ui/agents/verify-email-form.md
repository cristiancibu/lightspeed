# Verify email form

The code that was sent to an address.

```contract
use { VerifyEmailForm } from "@lightspeed/ui"

state said = ""
state wait = 0
task countdown when wait > 0:
  every(1000, tick)
action tick:
  wait = max(0, wait - 1)
state busy = false
task answer when busy
  after(1800, answered)
action send(code: string):
  busy = true
action answered:
  busy = false
  said = "Sent"
action resend:
  wait = 30
action cancel:
  said = ""
view:
  VerifyEmailForm(email="ada@example.com", submit=send, busy=busy, resend=resend, cancel=cancel, wait=wait)
```

- `wait` is how many seconds must pass before another code can be sent. Your app counts it down as shown here.
- The `task` must be in the app's root, not in a route's screen. Pass `wait` down with `provide` and `inject`.
- Phones can offer the code from a message above the keyboard.

```text
VerifyEmailForm(email: string, submit: action(string), resend: action(), cancel: action(), wait: number = 0, title: string = "Verify your email", busy: bool = false, error: string = "", testId: string = "verify", style: sizing?)
```
