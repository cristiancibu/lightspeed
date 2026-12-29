# Password Strength

How good a password is, while it is typed. It goes under the field of a new password, so that people see what a better one would have before they send it.

```contract
use { Input, InputKind, PasswordStrength } from "@lightspeed/ui"

state secret = ""
view:
  Input(bind=secret, label="New password", kind=InputKind.Password, autocomplete="new-password", reveal=true)
  PasswordStrength(value=secret)
```

- Length counts most: a long password scores well with letters alone.
- It refuses nothing. `least` is what your form asks for, and your server must check it again.
- The sign up and reset password forms already have it.

```text
PasswordStrength(value: string, least: number = 8, testId: string = "strength", style: sizing?)
```
