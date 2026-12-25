<picture>
  <source srcset="assets/lightspeed-logo-white.svg" media="(prefers-color-scheme: dark)">
  <img src="assets/lightspeed-logo-black.svg" alt="Lightspeed" width="420">
</picture>

A design system for [Exact](https://github.com/expo/exact), with components and blocks for web, iOS and macOS.
It is experimental, and no app has shipped with it.

## Use

You need an Exact app and [Bun](https://bun.sh). From this folder, copy Lightspeed into your app:

```sh
bun run sync ../my-app
```

```text
use { Button, ButtonVariant } from "@lightspeed/ui"

Button(label="Save", press=save, variant=ButtonVariant.Secondary)
```

Run `sync` again after `bun install` in the app, which removes the copy.

## Make it yours

```sh
bun run theme ../my-app --accent "#2563eb" --radius large --density comfortable
```

Every colour and size follows from these choices, and text stays readable in light and dark. They are kept in the
app's `lightspeed.theme.json`, which can also set single tokens. Don't redefine `ui.` tokens in `app.forma`: that
stops Exact 0.1.0's web preview.

## Documentation

The docs have a page with a live demo, an example and the props for each component and block, and a theme builder.

```sh
bun run docs:build   # builds docs/dist
bun run docs:serve   # shows it at http://127.0.0.1:4321/lightspeed/
```

Props come from the source, and `bun run docs:check` compiles every example on all three platforms. `BASE` sets the
folder the site is served from. It is `/lightspeed` unless you set it, and `BASE=/` is for a domain of its own.

## What is in it

- **Components:** Accordion, Alert, Alert Dialog, Aspect Ratio, Avatar, Badge, Button, Card, Checkbox, Collapsible,
  Context Menu, Dialog, Dropdown Menu, Empty State, Form Field, Hover Card, Icon, Input, Label, Link, List, Menubar,
  Popover, Progress, Radio Group, Select, Separator, Skeleton, Slider, Spinner, Switch, Table, Tabs, Text, Textarea,
  Toast, Toggle, Toggle Group, Tooltip.
- **Blocks:** sign in, sign up, verify email, forgot password and reset password forms, social connections, user menu.

All of them are experimental. The list of components and blocks follows
[React Native Reusables](https://github.com/founded-labs/react-native-reusables). The code is written for Exact.

## Develop

- `packages/ui`: the library. Tokens are in `ui.forma`, the theme generator in `theme/`.
- `apps/gallery`: shows every component and holds the tests. The docs run it for their demos.
- `docs`: the documentation site.

`bun run check` copies the library into the gallery, checks it on web, iOS and macOS, and runs the tests.
Run `bun run sync` after editing the library while `exact dev` is running. The copy is needed because
Exact's web build refuses sources outside the app directory. `exact` needs `EXACT_ROOT`.

## Rules the compiler enforces

- Library spacing, corners and colours are tokens, not literals.
- `:hover`, `:active` and `:focus-visible` colours are fixed at build time, so each variant is its own branch.
- `Icon` takes a literal `name`: iOS and macOS settle its shapes at build time.

- A library cannot ask which platform it runs on, and cannot give its own drawing `role="checkbox"` or `role="radio"`.
- A `label` holds one title and one control, as plain elements. A component cannot pass its slot on to another.
- `Input` writes its `type` out: without routes, the web build refuses one that changes.
- `exact check macos` can pass and the app still refuse to start, as with `enterkeyhint`. Run it too.
- On iOS a popover panel cannot sit in a route's screen, only a menu can.
- A large title opens small when its page is only a little taller than the screen space under it (Exact 0.1.0). `min-height="100%"` on the scrolled content avoids it.
- A timer (`task`) must be in the app's root, not in a route's screen.
- macOS takes only written-out `option`s in a `Select`, with no `for` or `if`.

## Known limits

- `Checkbox` and `RadioGroup` options are toggle buttons, so screen readers say "pressed" or "selected", not "checkbox" or "radio button". Arrow keys do not move between radio options; Tab does.
- `Switch` looks like a checkbox in Chrome and Firefox, which have no switch of their own. It is announced as a switch.
- On the web, menu items and the buttons of `AlertDialog` keep the browser's button face. With a face of their own, iOS refuses the menu items and drops the alert's buttons.
- `Collapsible` and `Popover` need an `if` around their content: Exact lets no library hide what it is given.
- `ContextMenu` opens on a right click or from its button. iOS reports a long press for route links only.
- `Popover`, `HoverCard`, `UserMenu` and `Tooltip` are drawn by the library, and a press elsewhere does not close them.
- `Tooltip` opens on a press, because phones have no hover. A mouse also gets the platform's hover tip. The bubble closes on a second press or Escape, not on a press elsewhere.
- Plain `exact test` refuses a menu opened by a button with its own background or an icon, so the menu test runs in Chrome only: `exact test web menu.test.contract`.
- `Switch`, `Slider` and the `Select` menu are the platform's own, and take its accent colour. So does `Progress` on macOS.
- `List` draws every row, and has no swipe actions. For long lists, or rows that swipe to delete, use Exact's `list`.
- On iOS, screen readers get a `Table` as a named group of texts, without rows and columns.
- Exact's Chrome runner cannot operate a picker or slider, or check names, focus or `disabled`, so some tests fail or are unknown there. They all pass with plain `exact test`.

Type sizes are in `rem`, so text follows the reader's text-size setting.
