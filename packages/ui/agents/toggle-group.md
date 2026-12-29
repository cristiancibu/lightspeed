# Toggle Group

Toggles that belong together. It suits a small set in a toolbar, such as left, centre and right.

```contract
use { ToggleGroup, ToggleOption } from "@lightspeed/ui"

state days = ["mon", "wed"]
view:
  ToggleGroup(bind=days, label="Days", multiple=true, options=[
    ToggleOption(value="mon", label="Mon"),
    ToggleOption(value="tue", label="Tue"),
    ToggleOption(value="wed", label="Wed"),
    ToggleOption(value="thu", label="Thu")
  ])
```

- One at most is pressed. Set `multiple` to allow several.
- It shows 50 options at most.

```text
ToggleGroup(label: string, options: ToggleOption[], values: string[], change: action(string[]), multiple: bool = false, disabled: bool = false, testId: string = "toggles")  // bind replaces values and its action
ToggleOption(value: string, label: string)  // a record
```
