# Separator

A line between things. It splits groups that space alone doesn't keep apart, such as two parts of a menu.

```contract
use { Separator, Text, TextSize, TextTone } from "@lightspeed/ui"

column(gap=4):
  Text(value="Lightspeed", strong=true)
  Text(value="One set of components, made for Exact.", size=TextSize.Small, tone=TextTone.Muted)
Separator()
row(gap=16, align-items="center"):
  Text(value="Web", size=TextSize.Small)
  Separator(vertical=true)
  Text(value="iOS", size=TextSize.Small)
  Separator(vertical=true)
  Text(value="macOS", size=TextSize.Small)
Separator(label="or all of them")
```

```text
Separator(vertical: bool = false, label: string = "")
```
