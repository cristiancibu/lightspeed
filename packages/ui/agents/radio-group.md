# Radio Group

One choice out of a few. It shows every option at once, so people can compare them, such as delivery times or plans.

```contract
use { RadioGroup, RadioOption } from "@lightspeed/ui"

state seat = "window"
view:
  RadioGroup(bind=seat, label="Seat", options=[
    RadioOption(value="window", label="Window"),
    RadioOption(value="aisle", label="Aisle"),
    RadioOption(value="wing", label="On the wing")
  ])
```

- Tab moves between the options, and arrow keys don't.
- Screen readers say "selected" rather than "radio button".

```text
RadioGroup(label: string, value: string, change: action(string), options: RadioOption[], help: string = "", error: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces value and its action
RadioOption(value: string, label: string)  // a record
```
