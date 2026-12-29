# Form Field

A title, help and error around a control of your own. It gives a slider, a switch or a control you made the same frame as the library's own fields.

```contract
use { FormField, IconButton, IconName, Text } from "@lightspeed/ui"

state crew = 2
action fewer:
  crew = crew - 1
action more:
  crew = crew + 1
view:
  FormField(label="Crew", help="A capsule holds four."):
    row(gap=12, align-items="center"):
      IconButton(label="One fewer", icon=IconName.Minus, bordered=true, disabled=(crew == 1), press=fewer)
      Text(value=`${crew}`, strong=true)
      IconButton(label="One more", icon=IconName.Plus, bordered=true, disabled=(crew == 4), press=more)
```

- Input, Textarea and Select already have a title, help and error.
- Give your control its own name: screen readers skip the title here, so they don't read it twice.

```text
FormField(label: string, help: string = "", error: string = "", testId: string = "", style: sizing?)  // takes indented content
```
