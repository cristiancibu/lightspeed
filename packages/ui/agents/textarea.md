# Textarea

Several lines of text. It gives people room for a message, a note or a bio.

```contract
use { Textarea } from "@lightspeed/ui"

state log = ""
view:
  Textarea(bind=log, label="Captain's log", placeholder="Quiet day. Saw a comet.", rows=4)
```

```text
Textarea(label: string, value: string, edit: action(string), rows: number = 2, placeholder: string = "", help: string = "", error: string = "", disabled: bool = false, id: string = "", testId: string = "", style: sizing?)  // bind replaces value and its action
```
