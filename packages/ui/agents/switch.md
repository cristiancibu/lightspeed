# Switch

A setting that takes effect at once. It turns something on or off with no Save button, such as notifications or dark mode.

```contract
use { Switch } from "@lightspeed/ui"

state airplane = true
state gravity = false
view:
  Switch(bind=airplane, label="Airplane mode", help="Also works in rockets.")
  Switch(bind=gravity, label="Artificial gravity")
```

- iOS and macOS show their own switch, in its accent colour. Browsers other than Safari have none, and neither has Android, so there Lightspeed draws it in your theme's colours.
- In an app with routes, this and the other components that differ by platform stop `expect text` in Exact 0.1.0's Chrome runner. Plain `exact test` works.

```text
Switch(label: string, checked: bool, change: action(bool), help: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces checked and its action
```
