# Collapsible

A title that opens and closes the content under it. It keeps extra settings or details out of the way until someone asks for them.

```contract
use { Collapsible, Text, TextTone } from "@lightspeed/ui"

state open = true
view:
  Collapsible(bind=open, title="Jupiter's largest moons"):
    if open:
      column(gap=8):
        for moon in ["Ganymede", "Callisto", "Io", "Europa"] key=moon:
          Text(value=moon, tone=TextTone.Muted)
```

- Write the `if` yourself. Exact doesn't let a library hide what you put in it.

```text
Collapsible(title: string, open: bool, change: action(bool), testId: string = "collapsible", style: sizing?)  // bind replaces open and its action, takes indented content
```
