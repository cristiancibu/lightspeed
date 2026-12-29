# Menubar

Menus side by side. It suits apps with many commands, such as an editor, where people expect File, Edit and View.

```contract
use { Menu, MenuItem, Menubar, Text, TextSize, TextTone } from "@lightspeed/ui"

state did = "Nothing done yet"
action act(value: string):
  did = value
view:
  Menubar(label="Flight plan"):
    Menu(id="plan-file", label="File", select=act, items=[MenuItem(value="New plan", label="New plan"), MenuItem(value="Saved", label="Save")])
    Menu(id="plan-edit", label="Edit", select=act, items=[MenuItem(value="Undone", label="Undo"), MenuItem(value="Cleared", label="Clear", destructive=true)])
  Text(value=did, size=TextSize.Small, tone=TextTone.Muted)
```

- This one sits in the page. For the Mac's own menu bar, put Exact's `-exact-menu` on a button.

```text
Menubar(label: string, testId: string = "")  // takes indented content
```
