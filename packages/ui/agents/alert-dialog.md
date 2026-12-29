# Alert Dialog

A yes or no question that must be answered. Keep it for steps that can't be undone, such as deleting an account.

```contract
use { AlertDialog, Button, ButtonVariant, Text, TextSize, TextTone } from "@lightspeed/ui"

state status = "Ready for launch"
action ask:
  showModal("abort-launch")
action abort:
  close("abort-launch")
  status = "Launch aborted"
view:
  Button(label="Abort launch", press=ask, variant=ButtonVariant.Destructive)
  Text(value=status, size=TextSize.Small, tone=TextTone.Muted)
  AlertDialog(id="abort-launch", title="Abort the launch?", description="The next window is in 26 months.", confirmLabel="Abort", confirm=abort, destructive=true)
```

- iOS and macOS show their own alert. The web draws one in your theme's look, and a press outside doesn't close it.
- `id` must be written out and be unique on the page. In a route, the web build needs `"web_mounted_references": true` in `app.json`.

```text
AlertDialog(id: string, title: string, description: string, confirmLabel: string, confirm: action(), cancelLabel: string = "Cancel", destructive: bool = false)
```
