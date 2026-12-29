# Empty State

What to show in place of an empty list. It tells people why nothing is there and gives them a first step, on a new account or after a search with no results.

```contract
use { Alert, AlertVariant, EmptyState, IconName } from "@lightspeed/ui"

state signals = 0
action listen:
  signals = 1
view:
  if signals == 0:
    EmptyState(title="No signals yet", description="Point the dish at the sky and listen.", icon=IconName.Search, actionLabel="Listen", action=listen)
  else:
    Alert(title="Signal received", description="It says hello.", variant=AlertVariant.Success)
```

```text
EmptyState(title: string, description: string = "", icon: IconName = IconName.Info, actionLabel: string = "", action: action() = noop, testId: string = "empty", style: sizing?)
```
