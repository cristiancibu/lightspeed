# Calendar

A month of days, to pick one or a few in a row. It suits a date that people choose by looking, such as a trip, a booking or the days a report covers.

```contract
use { Calendar, Text, TextSize, TextTone } from "@lightspeed/ui"

resource time = exactTime()
state leave = ""
state home = ""
action travel(first: string, second: string):
  leave = first
  home = second
view:
  Calendar(label="Trip", today=formatDate(time.epochAtZero, time.utcOffset, "iso"), from=leave, to=home, pick=travel, range=true)
  Text(value=(leave == "" ? "Pick the day you leave." : leave == home ? "Now the day you come home." : `${formatDate(leave, 0, "month-day")} to ${formatDate(home, 0, "month-day")}`), size=TextSize.Small, tone=TextTone.Muted)
```

- Days are text, as Exact writes them: `"2026-03-09"`. Without `range`, `pick` gets the same day twice.
- `today` comes from your app's root, because Exact lets nothing else read the clock. Pass it down as a prop, or with `provide`.
- `max` is the last day that can be picked. Set `monday` to start the week there.
- The arrow keys move between days, and Tab goes to the chosen one.

```text
Calendar(label: string, today: string, from: string, to: string, pick: action(string, string), range: bool = false, max: string = "", monday: bool = false, testId: string = "calendar", style: sizing?)
```
