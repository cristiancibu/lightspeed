# Checkbox

A choice that takes effect when a form is sent. It suits terms to agree to, and lists where people tick as many as they like.

```contract
use { Checkbox } from "@lightspeed/ui"

state terms = true
state window = false
state pets = false
view:
  Checkbox(bind=terms, label="Accept the flight rules", help="You can read them again on board.")
  Checkbox(bind=window, label="I'd like a window seat")
  Checkbox(bind=pets, label="Travel with a pet", disabled=true)
```

- Screen readers say "pressed" rather than "checkbox": Exact reserves that role for native controls, and iOS has none.

```text
Checkbox(label: string, checked: bool, change: action(bool), help: string = "", error: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces checked and its action
```
