# Tabs

Views that share one place. It suits a few parts of one subject that people look at one at a time, such as Account and Password.

```contract
use { Card, IconName, TabMotion, TabOption, Tabs } from "@lightspeed/ui"

state tab = "crew"
view:
  Tabs(bind=tab, id="flight", label="Flight", motion=TabMotion.Slide, tabs=[
    TabOption(value="crew", label="Crew", icon=some(IconName.Users)),
    TabOption(value="cargo", label="Cargo", icon=some(IconName.Package)),
    TabOption(value="fuel", label="Fuel", icon=some(IconName.Fuel))
  ]):
    Card(title=(tab == "crew" ? "Two on board" : tab == "cargo" ? "Forty kilos" : "Half full"), description=(tab == "crew" ? "Ada flies, Grace navigates." : tab == "cargo" ? "Mostly snacks." : "Enough to come back."))
```

## Without icons

An icon is optional. Write it as `icon=some(IconName.Star)`, or leave it out.

```contract
use { TabOption, Tabs, Text } from "@lightspeed/ui"

state view = "day"
view:
  Tabs(bind=view, id="plan-view", label="Plan", tabs=[
    TabOption(value="day", label="Day"),
    TabOption(value="week", label="Week"),
    TabOption(value="month", label="Month")
  ]):
    Text(value=(view == "day" ? "Pack the snacks." : view == "week" ? "Test the engine." : "Launch."))
```

## Motion

`motion` moves the content when the tab changes. `Slide` comes from the side you are going to, `Rise` from below, `Zoom` from a little smaller, and `Fade` stays in place. Without it, the content changes at once.

```contract
use { Button, ButtonSize, ButtonVariant, Card, IconName, TabMotion, TabOption, Tabs } from "@lightspeed/ui"

state motion = TabMotion.Slide
state stop = "moon"
action slide:
  motion = TabMotion.Slide
action rise:
  motion = TabMotion.Rise
action zoom:
  motion = TabMotion.Zoom
action fade:
  motion = TabMotion.Fade
view:
  row(gap=8, flex-wrap="wrap"):
    Button(label="Slide", press=slide, size=ButtonSize.Small, variant=ButtonVariant.Outline)
    Button(label="Rise", press=rise, size=ButtonSize.Small, variant=ButtonVariant.Outline)
    Button(label="Zoom", press=zoom, size=ButtonSize.Small, variant=ButtonVariant.Outline)
    Button(label="Fade", press=fade, size=ButtonSize.Small, variant=ButtonVariant.Outline)
  Tabs(bind=stop, id="stops", label="Stops", motion=motion, tabs=[
    TabOption(value="moon", label="Moon", icon=some(IconName.Moon)),
    TabOption(value="sun", label="Sun", icon=some(IconName.Sun)),
    TabOption(value="star", label="Star", icon=some(IconName.Star))
  ]):
    Card(title=(stop == "moon" ? "Three days" : stop == "sun" ? "Too warm" : "Very far"), description="Press a motion, then another tab.")
```

## A motion of your own

With `TabMotion.Custom` the content is made anew at each change, so an `animation` on a box inside it plays each time. Write the `keyframes` in your app.

```contract
use { Card, TabMotion, TabOption, Tabs } from "@lightspeed/ui"

keyframes tumble:
  from opacity=0.01 rotate="-6deg" scale=0.9
  to opacity=1 rotate="0deg" scale=1

state side = "heads"
view:
  Tabs(bind=side, id="coin", label="Coin", motion=TabMotion.Custom, tabs=[
    TabOption(value="heads", label="Heads"),
    TabOption(value="tails", label="Tails")
  ]):
    column(animation="tumble 320ms ease-out"):
      Card(title=(side == "heads" ? "You go first" : "They go first"), description="Toss it again.")
```

- With a `motion`, keep what people type inside the tabs in your own state: the content is made anew when the tab changes.
- For people who ask their device for less motion, nothing moves. Exact doesn't play these on Android yet, so there the content changes at once.

```text
Tabs(id: string, label: string, tabs: TabOption[], value: string, change: action(string), motion: TabMotion = TabMotion.None, style: sizing?)  // bind replaces value and its action, takes indented content
TabOption(value: string, label: string, icon: IconName? = none)  // a record
TabMotion: TabMotion.None | TabMotion.Slide | TabMotion.Fade | TabMotion.Rise | TabMotion.Zoom | TabMotion.Custom
```
