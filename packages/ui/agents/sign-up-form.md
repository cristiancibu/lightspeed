# Sign up form

A new account with an email and a password.

```contract
use { SignUpForm } from "@lightspeed/ui"

state said = ""
action send(email: string, password: string):
  said = "Sent"
action signIn:
  said = ""
action social(name: string):
  said = name
view:
  SignUpForm(submit=send, signIn=signIn, social=social)
```

- `least` is the shortest password it takes. Your server must check it again.
- Once someone types a password, the form shows how strong it is: see Password Strength.

```text
SignUpForm(submit: action(string, string), signIn: action(), social: action(string), title: string = "Create your account", description: string = "Welcome! Please fill in the details to get started.", least: number = 8, busy: bool = false, error: string = "", testId: string = "sign-up", style: sizing?)
```
