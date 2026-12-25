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
- macOS takes only written-out `option`s in a `Select`, with no `for` or `if`.

## Known limits

- `Checkbox` and `RadioGroup` options are toggle buttons, so screen readers say "pressed" or "selected", not "checkbox" or "radio button". Arrow keys do not move between radio options; Tab does.
- `Switch` looks like a checkbox in Chrome and Firefox, which have no switch of their own. It is announced as a switch.
- `Switch`, `Slider` and the `Select` menu are the platform's own, and take its accent colour.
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
| Dialog, Menu, Tabs, Toast, Tooltip | Planned |
| List, Table, Progress, Empty State | Planned |

Planned, experimental, implemented, then production-ready once tested on every target platform.
