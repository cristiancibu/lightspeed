# Tabs

Views that share one place. It suits a few parts of one subject that people look at one at a time, such as Account and Password.

```contract
use { Card, TabOption, Tabs } from "@lightspeed/ui"

state tab = "crew"
view:
  Tabs(bind=tab, id="flight", label="Flight", tabs=[
    TabOption(value="crew", label="Crew"),
    TabOption(value="cargo", label="Cargo")
  ]):
    Card(title=(tab == "crew" ? "Two on board" : "Forty kilos"), description=(tab == "crew" ? "Ada flies, Grace navigates." : "Mostly snacks."))
```

```text
Tabs(id: string, label: string, tabs: TabOption[], value: string, change: action(string), style: sizing?)  // bind replaces value and its action, takes indented content
TabOption(value: string, label: string)  // a record
```
