# Dialog

A panel over the page. On iOS it is a sheet. It suits a short task that shouldn't take people away from where they are, such as renaming a project.

```contract
use { Button, ButtonVariant, Dialog, Heading, Input } from "@lightspeed/ui"

state ship = "Swift"
action edit:
  showModal("rename-ship")
view:
  Heading(value=ship, level=3)
  Button(label="Rename the ship", variant=ButtonVariant.Outline, press=edit)
  Dialog(id="rename-ship", title="Rename the ship", description="The crew sees the new name at once."):
    Input(bind=ship, label="Name")
```

- Open it with `showModal("id")` and close it with `close("id")`. It has a Close button, and Escape or a press outside closes it too.
- `id` must be written out and be unique on the page. In a route, the web build needs `"web_mounted_references": true` in `app.json`.

```text
Dialog(id: string, title: string, description: string = "", closeLabel: string = "Close", closed: action() = noop)  // takes indented content
```
