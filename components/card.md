# Card

A bordered surface that groups related content. It sets one subject apart from the rest of the page, such as a plan, a project or a short form.

```contract
use { Button, ButtonVariant, Card } from "@lightspeed/ui"

Card(title="Mars, one way", description="Seven months, window seat."):
  column(gap=8):
    Button(label="Book the seat")
    Button(label="Compare planets", variant=ButtonVariant.Outline)
```

- Its parts sit 24px apart. Put things that belong closer together in a `column` with a smaller `gap`.
- Leave `title` and `description` out for a plain surface.

```text
Card(title: string = "", description: string = "", testId: string = "", style: sizing?)  // takes indented content
```
