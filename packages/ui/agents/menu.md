# Dropdown Menu

A button that opens a menu. It keeps the actions people need less often behind one button, such as Rename, Duplicate and Delete.

```contract
use { Menu, MenuItem, Text, TextSize, TextTone } from "@lightspeed/ui"

state by = "distance"
action sort(value: string):
  by = value
view:
  Menu(id="sort-planets", label="Sort by", value=by, select=sort, items=[
    MenuItem(value="distance", label="Distance"),
    MenuItem(value="size", label="Size"),
    MenuItem(value="moons", label="Moons")
  ])
  Text(value=`Planets by ${by}`, size=TextSize.Small, tone=TextTone.Muted)
```

- Give `value` to show a tick beside the current choice.
- `id` must be written out and be unique on the page.
- iOS and macOS show their own menu, and Android opens a list in the middle of the screen. The web draws one: arrow keys move through it, and Escape or a press elsewhere closes it.

```text
Menu(id: string, label: string, items: MenuItem[], select: action(string), value: string = "", testId: string = "")
MenuItem(value: string, label: string, destructive: bool = false)  // a record
```
