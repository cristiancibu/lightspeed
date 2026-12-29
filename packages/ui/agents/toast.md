# Toast

A short message that leaves by itself. It confirms something that just happened and needs no answer, such as a saved change.

```contract
use { Button, ButtonVariant, Toast } from "@lightspeed/ui"

state message = ""
action save:
  message = "Course saved."
action dismiss:
  message = ""
view:
  Button(label="Save the course", variant=ButtonVariant.Outline, press=save)
  Toast(message=message, dismiss=dismiss)
```

- Put it in the app's root, after the `outlet`: Exact runs its timer only there.
- `above` lifts it by that many pixels, for a screen that keeps a bar or a field at its bottom.

```text
Toast(message: string, dismiss: action(), dismissLabel: string = "Dismiss", above: number = 0, testId: string = "toast")
```
