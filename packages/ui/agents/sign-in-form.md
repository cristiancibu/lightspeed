# Sign in form

Email and password, with ways to the other forms.

```contract
use { SignInForm } from "@lightspeed/ui"

state problem = ""
action signIn(email: string, password: string):
  problem = "That email and password don't match."
action forgot:
  problem = ""
action signUp:
  problem = ""
action social(name: string):
  problem = `${name} isn't set up yet.`
view:
  SignInForm(submit=signIn, forgot=forgot, signUp=signUp, social=social, error=problem)
```

- It checks that both fields are filled in, moves to the first one that isn't, and then calls `submit` with the email and the password.
- Set `busy` while your server answers, and `error` when it says no.
- Lightspeed doesn't sign anyone in: your app sends the details to your server.

```text
SignInForm(submit: action(string, string), forgot: action(), signUp: action(), social: action(string), title: string = "Sign in to your app", description: string = "Welcome back! Please sign in to continue", busy: bool = false, error: string = "", testId: string = "sign-in", style: sizing?)
```
