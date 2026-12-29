# Icon Picker

One of the icons, picked from a panel of them all. It lets people give a project, a list or a folder a face of its own.

```contract
use { Icon, IconButton, IconName, IconPicker } from "@lightspeed/ui"

state badge = IconName.Star
view:
  IconPicker(bind=badge, label="Mission badge")
  row(gap=12, align-items="center"):
    Icon(name=badge, size=32)
    IconButton(label="Badge", icon=badge, bordered=true)
```

- It offers the icons that Lightspeed has, and gives you an `IconName`.
- Give each one on a page its own `testId`.

```text
IconPicker(label: string, value: IconName, change: action(IconName), help: string = "", disabled: bool = false, testId: string = "icon", style: sizing?)  // bind replaces value and its action
```
