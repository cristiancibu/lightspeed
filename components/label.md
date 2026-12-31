# Label

The title of a control of your own. It names a slider, a group of options or anything else that has no title built in.

```contract
use { Label, Text, TextSize, TextTone } from "@lightspeed/ui"

state suit = "Orange"
action pick(colour: string):
  suit = colour
view:
  Label(value="Suit colour", id="suit-colour")
  row(role="group", aria-labelledby="suit-colour", gap=10):
    for colour in ["Orange", "Green", "Blue"] key=colour:
      button(
        press=pick(colour), aria-label=colour, aria-pressed=(colour == suit), appearance="none", cursor="pointer",
        width=32, height=32, border-radius=16, opacity=(colour == suit ? 1 : 0.35),
        background-color=(colour == "Orange" ? "#ff5a36" : colour == "Green" ? "#1f9d61" : "#3b6cf6")
      )
  Text(value=suit, size=TextSize.Small, tone=TextTone.Muted)
```

- Lightspeed's fields have their titles built in.

```text
Label(value: string, id: string = "", disabled: bool = false)
```
