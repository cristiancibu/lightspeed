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

## Actions

Without `value` the rows are plain actions. Each can have an icon and a shortcut, and `destructive` makes one red.

```contract
use { IconName, Menu, MenuItem, Text, TextSize, TextTone } from "@lightspeed/ui"

state done = "Nothing yet"
action act(value: string):
  done = value
view:
  Menu(id="note-actions", label="Note", select=act, items=[
    MenuItem(value="Renamed", label="Rename", icon=some(IconName.Pencil)),
    MenuItem(value="Copied", label="Duplicate", icon=some(IconName.Copy), shortcut="Mod+D"),
    MenuItem(value="Pinned", label="Pin", icon=some(IconName.Star), disabled=true),
    MenuItem(value="Deleted", label="Delete", icon=some(IconName.Trash), divider=true, destructive=true)
  ])
  Text(value=done, size=TextSize.Small, tone=TextTone.Muted)
```

- Give `value` to show a tick beside the current choice.
- `id` must be written out and be unique on the page.
- iOS and macOS show their own menu, and Android opens a list in the middle of the screen. The web draws one: arrow keys move through it, and Escape or a press elsewhere closes it.
- Its rows take icons, shortcuts, ticks, lines, titles and menus of their own. The page of Menubar shows them all.

```text
Menu(id: string, label: string, items: MenuItem[], select: action(string), value: string = "", testId: string = "")
MenuItem(value: string, label: string, destructive: bool = false, icon: IconName? = none, shortcut: string = "", checked: bool? = none, disabled: bool = false, divider: bool = false, heading: string = "", items: SubMenuItem[] = [])  // a record
SubMenuItem(value: string, label: string, icon: IconName? = none, shortcut: string = "", checked: bool? = none, destructive: bool = false, disabled: bool = false, divider: bool = false)  // a record
```
