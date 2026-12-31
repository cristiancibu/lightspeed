# Badge

A short status label. It marks one thing among others, such as a new message, a paid invoice or a beta feature.

```contract
use { Badge, BadgeVariant } from "@lightspeed/ui"

row(gap=8, flex-wrap="wrap", justify-content="center"):
  Badge(label="New")
  Badge(label="Boarding", variant=BadgeVariant.Secondary)
  Badge(label="Gate 4", variant=BadgeVariant.Outline)
  Badge(label="In orbit", variant=BadgeVariant.Success)
  Badge(label="Delayed", variant=BadgeVariant.Warning)
  Badge(label="Cancelled", variant=BadgeVariant.Destructive)
```

- The words must carry the meaning. Colour only supports it.

```text
Badge(label: string, variant: BadgeVariant = BadgeVariant.Default, testId: string = "")
BadgeVariant: BadgeVariant.Default | BadgeVariant.Secondary | BadgeVariant.Destructive | BadgeVariant.Outline | BadgeVariant.Success | BadgeVariant.Warning
```
