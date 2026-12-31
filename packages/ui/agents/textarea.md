# Textarea

Several lines of text. It gives people room for a message, a note or a bio.

```contract
use { Textarea } from "@lightspeed/ui"

state log = ""
view:
  Textarea(bind=log, label="Captain's log", placeholder="Quiet day. Saw a comet.", rows=4)
```

## Grow with the text

`rows` is the height it starts with. With `maxRows` it gets taller as people type, up to that many lines, and then it scrolls.

```contract
use { Textarea } from "@lightspeed/ui"

state note = ""
view:
  Textarea(bind=note, label="Message", placeholder="Write a few lines", rows=2, maxRows=6)
```

## Width and height

It is as wide as its place. `style` takes `width`, `min-width` and `max-width`. In a browser, `resizable` lets people drag it taller by its corner. Without it, the size stays as you set it.

```contract
use { Textarea } from "@lightspeed/ui"

style ShortBio:
  width="100%"
  max-width=280

state bio = ""
state story = ""
view:
  Textarea(bind=bio, label="Bio", rows=2, style=ShortBio)
  Textarea(bind=story, label="Story", rows=3, resizable=true)
```

- Nobody can drag it wider than its place. The height is locked too, unless you give it `resizable` or `maxRows`.
- Browsers draw a small mark in the corner of every text area, also where there is nothing to drag.

```text
Textarea(label: string, value: string, edit: action(string), rows: number = 2, placeholder: string = "", help: string = "", error: string = "", disabled: bool = false, id: string = "", testId: string = "", style: sizing?, maxRows: number = 0, resizable: bool = false)  // bind replaces value and its action
```
