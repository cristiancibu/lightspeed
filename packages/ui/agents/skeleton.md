# Skeleton

A grey shape in the place of loading content. It suits a first load when you know the layout that is coming, such as a profile or a list, so the page doesn't jump when the content lands.

```contract
use { Avatar, Button, ButtonVariant, Reveal, Skeleton, Text, TextSize, TextTone } from "@lightspeed/ui"

state landed = false
action toggle:
  landed = !landed
view:
  if landed:
    Reveal():
      row(gap=16, align-items="center"):
        Avatar(initials="AL", size=3)
        column(gap=4):
          Text(value="Ada Lovelace", strong=true)
          Text(value="Back from orbit", size=TextSize.Small, tone=TextTone.Muted)
  else:
    row(gap=16, align-items="center"):
      box(display="grid", width=48, height=48):
        Skeleton(round=true)
      column(flex=1, gap=8):
        Skeleton()
        box(width="70%"):
          Skeleton()
  Button(label=(landed ? "Load again" : "Finish loading"), variant=ButtonVariant.Outline, press=toggle)
```

## With and without Reveal

The same content arrives twice. On the left it snaps into place. On the right it is in a `Reveal`, and fades in.

```contract
use { Button, ButtonVariant, Reveal, Skeleton, Text, TextSize, TextTone } from "@lightspeed/ui"

state landed = false
action toggle:
  landed = !landed
view:
  row(gap=24):
    column(flex=1, gap=8, height=88):
      Text(value="On its own", size=TextSize.Small, tone=TextTone.Muted)
      if landed:
        column(gap=4):
          Text(value="Ada Lovelace", strong=true)
          Text(value="Back from orbit", size=TextSize.Small)
      else:
        Skeleton()
        Skeleton()
    column(flex=1, gap=8, height=88):
      Text(value="In a Reveal", size=TextSize.Small, tone=TextTone.Muted)
      if landed:
        Reveal():
          column(gap=4):
            Text(value="Ada Lovelace", strong=true)
            Text(value="Back from orbit", size=TextSize.Small)
      else:
        Skeleton()
        Skeleton()
  Button(label=(landed ? "Load again" : "Finish loading"), variant=ButtonVariant.Outline, press=toggle)
```

## A card

Give the skeletons the size of what is coming, so that nothing below them moves.

```contract
use { Badge, Button, ButtonVariant, Card, Heading, Reveal, Skeleton, Text, TextSize, TextTone } from "@lightspeed/ui"

state landed = false
action toggle:
  landed = !landed
view:
  Card():
    if landed:
      Reveal():
        column(gap=16, height=128):
          Heading(value="Europa Clipper", level=3)
          Text(value="On its way to a moon of Jupiter with an ocean under its ice.", size=TextSize.Small, tone=TextTone.Muted)
          Badge(label="In flight")
    else:
      column(gap=16, height=128):
        box(width="60%"):
          Skeleton()
        column(gap=8):
          Skeleton()
          box(width="80%"):
            Skeleton()
  Button(label=(landed ? "Load again" : "Finish loading"), variant=ButtonVariant.Outline, press=toggle)
```

## A list

One `Reveal` around the whole list brings all its rows in together.

```contract
use { Button, ButtonVariant, List, ListItem, Reveal, Skeleton } from "@lightspeed/ui"

state landed = false
action toggle:
  landed = !landed
view:
  if landed:
    Reveal():
      List(label="Crew", items=[
        ListItem(id="ada", title="Ada", detail="Commander"),
        ListItem(id="mae", title="Mae", detail="Pilot"),
        ListItem(id="yuri", title="Yuri", detail="Engineer")
      ])
  else:
    column(gap=24, padding=16):
      for name in ["ada", "mae", "yuri"] key=name:
        column(gap=8):
          box(width="35%"):
            Skeleton()
          box(width="55%"):
            Skeleton()
  Button(label=(landed ? "Load again" : "Finish loading"), variant=ButtonVariant.Outline, press=toggle)
```

- Screen readers skip it, so also say that something is loading, with a Spinner or a line of text.
- Put what has loaded in a `Reveal`, so that it fades in rather than snaps into place. Your app decides when to swap the two.
- Set `still` on both for readers who ask for less motion. See Spinner.

```text
Skeleton(round: bool = false, still: bool = false, testId: string = "", style: sizing?)
Reveal(still: bool = false, testId: string = "", style: sizing?)  // takes indented content
```
