# User menu

A picture that opens a panel about the account.

```contract
use { UserMenu } from "@lightspeed/ui"

state said = ""
action manage:
  said = "Manage"
action signOut:
  said = "Signed out"
view:
  row(justify-content="flex-end"):
    UserMenu(name="Ada Lovelace", detail="ada@example.com", initials="AL", manage=manage, signOut=signOut)
```

- The panel lines up with the end of the picture, for the corner of a page. Set `start` when it sits on the left.
- Set `addAccount` and `add` for a row that adds an account.

```text
UserMenu(name: string, detail: string, initials: string, manage: action(), signOut: action(), src: string = "", addAccount: bool = false, add: action() = noop, start: bool = false, testId: string = "user-menu")
```
