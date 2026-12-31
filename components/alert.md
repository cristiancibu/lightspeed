# Alert

A message that stays in the page. It suits news that someone needs while they work, such as a failed payment or a trial that is about to end.

```contract
use { Alert, AlertVariant } from "@lightspeed/ui"

Alert(title="Launch moved to 09:40", description="Boarding starts an hour before.")
Alert(title="Strong winds", description="Keep your helmet on.", variant=AlertVariant.Warning)
Alert(title="Lost contact with the probe", variant=AlertVariant.Destructive)
```

- Set `live` when the message appears after an action, so that screen readers read it out.
- To ask a question use Alert Dialog. For a message that leaves by itself use Toast.

```text
Alert(title: string, description: string = "", variant: AlertVariant = AlertVariant.Default, live: bool = false, testId: string = "alert", style: sizing?)
AlertVariant: AlertVariant.Default | AlertVariant.Success | AlertVariant.Warning | AlertVariant.Destructive
```
