# Social connections

Buttons for Apple, Google and GitHub.

```contract
use { SocialConnections } from "@lightspeed/ui"

state said = ""
action pick(name: string):
  said = name
view:
  SocialConnections(select=pick)
```

## Two accounts

Turn off the ones your app doesn't have. The rest share the space.

```contract
use { SocialConnections } from "@lightspeed/ui"

state said = ""
action pick(name: string):
  said = name
view:
  column(gap=12):
    SocialConnections(select=pick, github=false, testId="apple-google")
    SocialConnections(select=pick, apple=false, testId="google-github")
    SocialConnections(select=pick, google=false, testId="apple-github")
```

## One account

A single button takes the whole width.

```contract
use { SocialConnections } from "@lightspeed/ui"

state said = ""
action pick(name: string):
  said = name
view:
  column(gap=12):
    SocialConnections(select=pick, google=false, github=false, testId="apple-only")
    SocialConnections(select=pick, apple=false, github=false, testId="google-only")
    SocialConnections(select=pick, apple=false, google=false, testId="github-only")
```

## Disabled

For while a sign-in is on its way.

```contract
use { SocialConnections } from "@lightspeed/ui"

state said = ""
action pick(name: string):
  said = name
view:
  SocialConnections(select=pick, disabled=true)
```

- `select` gets "apple", "google" or "github". The app does the signing in.
- The marks belong to their owners. Check each owner's rules for sign-in buttons before you ship.

```text
SocialConnections(select: action(string), apple: bool = true, google: bool = true, github: bool = true, disabled: bool = false, testId: string = "social")
```
