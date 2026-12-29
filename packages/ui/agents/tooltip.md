# Tooltip

A small info button that explains something. It explains a word or a setting that might puzzle someone, without filling the page with help.

```contract
use { Text, Tooltip } from "@lightspeed/ui"

row(gap=6, align-items="center"):
  Text(value="4 light-years")
  Tooltip(label="About light-years", value="How far light goes in a year.")
```

- A mouse over it opens it on the web, and a press opens it everywhere, because phones have no hover.
- A second press or Escape closes it.

```text
Tooltip(label: string, value: string, testId: string = "tooltip")
```
