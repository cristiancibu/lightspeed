# Accordion

Titles that each open their own text. It suits questions and answers, or details that most people skip.

```contract
use { Accordion, AccordionItem } from "@lightspeed/ui"

Accordion(start="speed", items=[
  AccordionItem(id="speed", title="How fast is light?", body="About 300,000 kilometres a second: seven times round the Earth."),
  AccordionItem(id="sun", title="How old is sunlight?", body="A little over eight minutes when it reaches you."),
  AccordionItem(id="ship", title="Can a ship go that fast?", body="No. Anything with mass would need endless energy.")
])
```

- One item is open at a time. Set `multiple` to let several stay open.
- It shows 50 items at most. For content that isn't text, use Collapsible.

```text
Accordion(items: AccordionItem[], multiple: bool = false, start: string = "", testId: string = "accordion", style: sizing?)
AccordionItem(id: string, title: string, body: string)  // a record
```
