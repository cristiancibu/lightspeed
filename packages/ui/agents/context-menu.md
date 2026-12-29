# Context Menu

Actions for the thing it holds. It gives files, messages and rows their shortcuts without a button on each one.

```contract
use { ContextMenu, MenuItem, Text, TextSize, TextTone } from "@lightspeed/ui"

state done = "Right-click the name"
action act(value: string):
  done = value
view:
  ContextMenu(label="Photo actions", select=act, items=[
    MenuItem(value="Shared", label="Share"),
    MenuItem(value="Renamed", label="Rename"),
    MenuItem(value="Deleted", label="Delete", destructive=true)
  ]):
    Text(value="Saturn, from the window")
  Text(value=done, size=TextSize.Small, tone=TextTone.Muted)
```

- It opens on a right click, and from the button beside it.
- A long press does nothing on iOS: Exact 0.1.0 reports one for route links only. That is why the button is there.

```text
ContextMenu(label: string, items: MenuItem[], select: action(string), testId: string = "context-menu")  // takes indented content
MenuItem(value: string, label: string, destructive: bool = false)  // a record
```
