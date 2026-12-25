# Lightspeed

A UI design system for [Exact](https://github.com/expo/exact), targeting web, iOS and macOS.

- `packages/ui`: the library. Tokens are in `ui.forma`, components in `components/`.
- `apps/gallery`: shows every component and holds its tests.

## Use

```text
use { Button, ButtonVariant } from "@lightspeed/ui"

Button(label="Save", press=save, variant=ButtonVariant.Secondary)
```

Form controls take `bind`, which reads and writes your state:

```text
Input(bind=draft.email, label="Email", kind=InputKind.Email, error=problem)
Select(bind=plan, label="Plan"):
  option("Free", value="free")
  option("Team", value="team")
RadioGroup(bind=size, label="Size", options=[RadioOption(value="s", label="Small")])
```

Overlays open by `id`, and state stays with you:

```text
AlertDialog(id="confirm", title="Delete the note?", message="This can't be undone.", confirmLabel="Delete", confirm=remove, destructive=true)
Menu(id="sort", label="Sort by", value=by, select=sort, items=[MenuItem(value="name", label="Name")])
Tooltip(label="About seats", value="A seat is one person who can sign in.")
```

Call `showModal("confirm")` to open a dialog. When it sits in a route, the web build needs
`"web_mounted_references": true` in `app.json`. Put `Toast` after the `outlet` in the app's root.

Lists and tables take their data as records:

```text
List(label="Notes", pressable=true, select=open, items=[ListItem(id="trip", title="Trip to Oslo", detail="Edited yesterday")])
Table(label="Seats", columns=[TableColumn(key="team", label="Team"), TableColumn(key="seats", label="Seats", numeric=true)], rows=[TableRow(id="design", cells=["Design", "5"])])
```

`Spinner` turns until you set `still`. To follow the reader's Reduce Motion setting, declare
`type Media = { prefersReducedMotion: bool }`, read it with `resource media = exactViewport() as shape Media`
and pass `still=media.prefersReducedMotion`. The library doesn't read it for you, because that
stops every `exact test web` in the app (Exact 0.1.0).

On iOS, a route's `header` is its navigation bar. Name the route's scroller with `navigationScroll`,
or a large title stays put and is drawn over the next page during a swipe back. Start that scroller
at the top of the screen: put top padding on the `header`, not on the page.

```text
column(navigationScroll="page", position="absolute", inset=0):
  header:
    text("Notes", role="heading", aria-level=1)
  scroll(id="page", flex=1, min-height=0):
    ...
```

An app overrides a token by defining it in its own `app.forma`:

```text
theme
  ui.primary = light-dark(#1d4ed8, #93c5fd)
```

## Develop

`bun run check` copies the library into the gallery, checks it on web, iOS and macOS, and runs the tests.
Run `bun run sync` after editing the library while `exact dev` is running. The copy is needed because
Exact's web build refuses sources outside the app directory.

## Rules the compiler enforces

- Library spacing, corners and colours are tokens, not literals.
- `:hover`, `:active` and `:focus-visible` colours are fixed at build time, so each variant is its own branch.
- `Icon` takes a literal `name`: iOS and macOS settle its shapes at build time.

- A library cannot ask which platform it runs on, and cannot give its own drawing `role="checkbox"` or `role="radio"`.
- A `label` holds one title and one control, as plain elements. A component cannot pass its slot on to another.
- On iOS a popover panel cannot sit in a route's screen, only a menu can.
- A large title opens small when its page is only a little taller than the screen space under it (Exact 0.1.0). `min-height="100%"` on the scrolled content avoids it.
- A timer (`task`) must be in the app's root, not in a route's screen.
- macOS takes only written-out `option`s in a `Select`, with no `for` or `if`.

## Known limits

- `Checkbox` and `RadioGroup` options are toggle buttons, so screen readers say "pressed" or "selected", not "checkbox" or "radio button". Arrow keys do not move between radio options; Tab does.
- `Switch` looks like a checkbox in Chrome and Firefox, which have no switch of their own. It is announced as a switch.
- On the web, menu items and the buttons of `AlertDialog` keep the browser's button face. With a face of their own, iOS refuses the menu items and drops the alert's buttons.
- `Tooltip` opens on a press, because phones have no hover. A mouse also gets the platform's hover tip. The bubble closes on a second press or Escape, not on a press elsewhere.
- Plain `exact test` refuses a menu opened by a button with its own background or an icon, so the menu test runs in Chrome only: `exact test web menu.test.contract`.
- `Switch`, `Slider` and the `Select` menu are the platform's own, and take its accent colour. So does `Progress` on macOS.
- `List` draws every row, and has no swipe actions. For long lists, or rows that swipe to delete, use Exact's `list`.
- On iOS, screen readers get a `Table` as a named group of texts, without rows and columns.
- Exact's Chrome runner cannot operate a picker or slider, or check names, focus or `disabled`, so some tests fail or are unknown there. They all pass with plain `exact test`.

Type sizes are in `rem`, so text follows the reader's text-size setting.

## Component status

| Component | Status |
| --- | --- |
| Text, Heading | Experimental |
| Icon | Experimental |
| Button | Experimental |
| Card | Experimental |
| Badge | Experimental |
| Link | Experimental |
| Input, Textarea, Select, Form Field | Experimental |
| Switch, Checkbox, Radio Group, Slider | Experimental |
| Dialog, Alert Dialog | Experimental |
| Menu, Tabs | Experimental |
| Toast, Tooltip | Experimental |
| List, Table | Experimental |
| Progress, Spinner, Empty State | Experimental |

Planned, experimental, implemented, then production-ready once tested on every target platform.
