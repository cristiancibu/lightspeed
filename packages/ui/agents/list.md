# List

Rows of one kind. It suits settings, contacts and other short sets that people read from top to bottom.

```contract
use { List, ListItem, Text, TextSize, TextTone } from "@lightspeed/ui"

state trip = ""
action open(id: string):
  trip = id
view:
  List(label="Trips", pressable=true, select=open, items=[
    ListItem(id="Moon", title="Moon", detail="Three days", value="2 seats"),
    ListItem(id="Mars", title="Mars", detail="Seven months", value="5 seats"),
    ListItem(id="Titan", title="Titan", detail="Seven years")
  ])
  Text(value=(trip == "" ? "Pick a trip" : `You picked ${trip}`), size=TextSize.Small, tone=TextTone.Muted)
```

- It draws every row and has no swipe actions. For long lists, or rows that swipe to delete, use Exact's `list`.

```text
List(label: string, items: ListItem[], pressable: bool = false, select: action(string) = noop, testId: string = "list", style: sizing?)
ListItem(id: string, title: string, detail: string = "", value: string = "")  // a record
```
