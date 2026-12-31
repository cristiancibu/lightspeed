# Context Menu

Actions for the thing it holds. It gives files, messages and rows their shortcuts without a button on each one.

```contract
use { ContextMenu, IconName, MenuItem, SubMenuItem, Text, TextSize, TextTone } from "@lightspeed/ui"

state done = "Right-click the name"
action act(value: string):
  done = value
view:
  ContextMenu(label="Photo actions", select=act, items=[
    MenuItem(value="Renamed", label="Rename", icon=some(IconName.Pencil)),
    MenuItem(value="share", label="Share", icon=some(IconName.Share), items=[
      SubMenuItem(value="Mailed", label="Mail"),
      SubMenuItem(value="Link copied", label="Copy link")
    ]),
    MenuItem(value="Deleted", label="Delete", icon=some(IconName.Trash), divider=true, destructive=true)
  ]):
    Text(value="Saturn, from the window")
  Text(value=done, size=TextSize.Small, tone=TextTone.Muted)
```

- It opens on a right click, and from the button beside it.
- A long press does nothing on iOS: Exact 0.1.0 reports one for route links only. That is why the button is there.
- Its rows are those of a Menubar: icons, ticks, lines, titles and menus of their own. A `shortcut` is only shown here. Put the same keys on a Menu or a button to make them work.

```text
ContextMenu(label: string, items: MenuItem[], select: action(string), testId: string = "context-menu")  // takes indented content
MenuItem(value: string, label: string, destructive: bool = false, icon: IconName? = none, shortcut: string = "", checked: bool? = none, disabled: bool = false, divider: bool = false, heading: string = "", items: SubMenuItem[] = [])  // a record
SubMenuItem(value: string, label: string, icon: IconName? = none, shortcut: string = "", checked: bool? = none, destructive: bool = false, disabled: bool = false, divider: bool = false)  // a record
```
