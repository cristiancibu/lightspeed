# Popover

A panel under a button, for anything. It holds a few settings or a small form that belong to one button, with the page still in view.

```contract
use { Input, Popover, Text, TextSize, TextTone } from "@lightspeed/ui"

state open = false
state width = "40"
view:
  Popover(bind=open, label="Porthole size"):
    if open:
      Input(bind=width, label="Width", help="In centimetres.")
  Text(value=`${width} cm wide`, size=TextSize.Small, tone=TextTone.Muted)
```

- Write the `if` yourself. Exact doesn't let a library hide what you put in it.
- The button, Escape or a press elsewhere closes it. To close it from inside, set your state to false.
- `testId` must be unique on the page: the panel uses it to find its place.
- Set `end` when the button is near the far edge of the window: the panel then opens towards the middle.

```text
Popover(label: string, open: bool, change: action(bool), end: bool = false, testId: string = "popover")  // bind replaces open and its action, takes indented content
```
