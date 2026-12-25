# Lightspeed

A UI design system for [Exact](https://github.com/expo/exact), targeting web, iOS and macOS.

- `packages/ui`: the library. Tokens are in `ui.forma`, components in `components/`.
- `apps/gallery`: shows every component and holds its tests.

## Use

```text
use { Button, ButtonVariant } from "@lightspeed/ui"

Button(label="Save", press=save, variant=ButtonVariant.Secondary)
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

## Component status

| Component | Status |
| --- | --- |
| Button | Experimental |

Planned, experimental, implemented, then production-ready once tested on every target platform.
