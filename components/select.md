# Select

One choice from a list. It saves room when there are more options than you want to show, such as countries or time zones.

```contract
use { Select, SelectOption } from "@lightspeed/ui"

state place = ""
view:
  Select(bind=place, id="place", label="Destination", placeholder="Where to?", options=[
    SelectOption(value="moon", label="Moon"),
    SelectOption(value="mars", label="Mars"),
    SelectOption(value="europa", label="Europa"),
    SelectOption(value="titan", label="Titan")
  ])
```

- `placeholder` shows while `value` is none of the options.
- The web draws the list. iOS and macOS open their own menu, with a tick beside the choice. Android opens the list in the middle of the screen.
- `id` must be written out and be unique on the page.

```text
Select(id: string, label: string, options: SelectOption[], value: string, change: action(string), placeholder: string = "Select an option", help: string = "", error: string = "", disabled: bool = false, testId: string = "", style: sizing?)  // bind replaces value and its action
SelectOption(value: string, label: string)  // a record
```
