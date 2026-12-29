# Hover Card

More about a name, on hover or press. It gives a quick look at a person or a project without leaving the page.

```contract
use { HoverCard } from "@lightspeed/ui"

HoverCard(label="@ada", title="Ada Lovelace", description="Wrote the first program, a century before the first computer.", initials="AL")
```

- Phones have no hover, so a press opens and closes it.

```text
HoverCard(label: string, title: string, description: string = "", initials: string = "", src: string = "", testId: string = "hover-card")
```
